import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { SessionUser } from './types'
import { clearActivity, isUserActive } from './activity'

/**
 * Backend manzili. `.env` dagi `VITE_API_URL` majburiy — noto'g'ri portga
 * jimgina ulanib qolmaslik uchun default qiymat berilmaydi.
 */
const configuredUrl = import.meta.env.VITE_API_URL

if (!configuredUrl) {
  throw new Error('VITE_API_URL sozlanmagan: .env faylida backend manzilini ko‘rsating')
}

export const API_URL = configuredUrl

/** Yuklangan fayllar API prefiksisiz, server root'idan beriladi. */
export const FILES_URL = API_URL.replace(/\/api\/v\d+\/?$/, '')

const TOKEN_KEY = 'itlive-auth'

export type StoredSession = {
  accessToken: string
  refreshToken?: string
  user: SessionUser
}

export function readSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(TOKEN_KEY)
    return raw ? (JSON.parse(raw) as StoredSession) : null
  } catch {
    return null
  }
}

export function writeSession(session: StoredSession) {
  localStorage.setItem(TOKEN_KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  clearActivity()
}

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const session = readSession()
  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session.accessToken}`
  }
  return config
})

/** Sessiya tugaganda kirish sahifasiga qaytaramiz. */
function endSession(reason: string) {
  clearSession()
  if (!location.pathname.startsWith('/login')) {
    location.assign(`/login?reason=${reason}`)
  }
}

/** Backend `{ message, code }` ko'rinishida xato qaytaradi. */
function errorCode(error: AxiosError): string | undefined {
  const data = error.response?.data as { code?: string; message?: { code?: string } } | undefined
  return data?.code ?? data?.message?.code
}

/**
 * Bir vaqtda bir nechta so'rov 401 olsa, refresh faqat bir marta yuborilsin.
 * Qolganlari shu va'daning natijasini kutadi.
 */
let refreshing: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  const session = readSession()
  if (!session?.refreshToken) return null

  try {
    // Interceptorga tushib qolmasligi uchun toza axios ishlatamiz.
    const { data } = await axios.post<{ accessToken: string; refreshToken?: string }>(
      `${API_URL}/auth/refresh`,
      { refreshToken: session.refreshToken },
      { headers: { 'Content-Type': 'application/json' } },
    )

    writeSession({
      ...session,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken ?? session.refreshToken,
    })
    return data.accessToken
  } catch {
    return null
  }
}

/**
 * Saqlangan sessiya haqiqiyligini tekshiradi: refresh token bilan yangi
 * juftlik so'raladi. Token yaroqsiz yoki foydalanuvchi o'chirilgan bo'lsa
 * `false` qaytadi — panel ochilmasligi kerak.
 */
export async function verifySession(): Promise<boolean> {
  const session = readSession()
  if (!session?.refreshToken) return false

  return (await refreshAccessToken()) !== null
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean }

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status
    const original = error.config as RetriableConfig | undefined

    if (status !== 401 || !original || original._retried || !readSession()) {
      return Promise.reject(error)
    }

    const code = errorCode(error)

    // Token butunlay yaroqsiz bo'lsa yangilashdan foyda yo'q.
    if (code === 'TOKEN_INVALID' || code === 'NO_TOKEN' || code === 'BAD_TOKEN') {
      endSession('invalid')
      return Promise.reject(error)
    }

    // Foydalanuvchi ancha vaqtdan beri saytga tegmagan bo'lsa — chiqaramiz.
    if (!isUserActive()) {
      endSession('idle')
      return Promise.reject(error)
    }

    original._retried = true

    refreshing = refreshing ?? refreshAccessToken().finally(() => {
      refreshing = null
    })
    const token = await refreshing

    if (!token) {
      endSession('expired')
      return Promise.reject(error)
    }

    // Yangi token bilan asl so'rovni takrorlaymiz.
    original.headers.Authorization = `Bearer ${token}`
    return api(original)
  },
)


/** Backend xatolarini o'qish mumkin bo'lgan matnga aylantiradi. */
export function apiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string | string[] } | undefined
    const message = data?.message
    if (Array.isArray(message)) return message.join(', ')
    if (typeof message === 'string') return message
    if (error.code === 'ERR_NETWORK') return 'Serverga ulanib bo‘lmadi'
    return error.message
  }
  if (error instanceof Error) return error.message
  return 'Noma’lum xatolik'
}

/** HTTP status kodi — "ruxsat yo'q" va "server o'chiq" holatlarini ajratish uchun. */
export function apiErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

/** Backend javoblari `{ success, data }` ko'rinishida qaytadi. */
export type ApiEnvelope<T> = { success: boolean; data: T; message?: string }
export type ApiMessage = { success: boolean; message: string }

/** Envelope ichidan `data` ni ajratib oladi. */
export async function unwrap<T>(promise: Promise<{ data: ApiEnvelope<T> }>): Promise<T> {
  const response = await promise
  return response.data.data
}

/** JWT ichidagi `exp` ni o'qiydi (millisekundda). Xato bo'lsa 0 qaytaradi. */
export function tokenExpiryMs(token: string): number {
  try {
    const payload = JSON.parse(atob(token.split('.')[1])) as { exp?: number }
    return payload.exp ? payload.exp * 1000 : 0
  } catch {
    return 0
  }
}

/** Joriy access token muddati tugaganmi? */
export function isAccessTokenExpired(): boolean {
  const session = readSession()
  if (!session?.accessToken) return false
  const exp = tokenExpiryMs(session.accessToken)
  return exp > 0 && exp <= Date.now()
}

/** Fayl nomidan to'liq URL yasaydi. */
export function fileUrl(nameOrUrl: string | null | undefined): string | undefined {
  if (!nameOrUrl) return undefined
  // Eski yozuvlarda rasm o'rniga "null"/"undefined" satri saqlangan bo'lishi mumkin.
  if (nameOrUrl === 'null' || nameOrUrl === 'undefined') return undefined
  if (/^https?:\/\//.test(nameOrUrl)) return nameOrUrl
  return `${FILES_URL}/${nameOrUrl.replace(/^\//, '')}`
}
