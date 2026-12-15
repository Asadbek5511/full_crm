/**
 * Foydalanuvchi oxirgi marta qachon harakat qilganini kuzatadi.
 *
 * Token muddati tugaganda shu vaqtga qarab qaror qilinadi:
 *  - yaqinda faol bo'lgan bo'lsa  -> token jimgina yangilanadi
 *  - ancha vaqt tegmagan bo'lsa   -> sessiya yopiladi
 *
 * Qiymat localStorage'da saqlanadi: aks holda sahifa qayta yuklanganda
 * hisob noldan boshlanib, bir soatdan keyin qaytgan foydalanuvchi ham
 * "faol" deb hisoblanardi.
 */

/** Shu muddatdan ko'p tegilmasa, token yangilanmaydi. */
export const INACTIVITY_LIMIT_MS = 5 * 60 * 1000

const STORAGE_KEY = 'itlive-last-activity'
/** Har bir harakatda yozmaslik uchun — 10 soniyada bir marta yetarli. */
const WRITE_THROTTLE_MS = 10_000

const EVENTS = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click']

function readStored(): number {
  const raw = Number(localStorage.getItem(STORAGE_KEY))
  return Number.isFinite(raw) && raw > 0 ? raw : 0
}

let lastActivity = readStored() || Date.now()
let lastWrite = 0

function markActive() {
  // Boshqa tabda turgan sahifani faollik deb hisoblamaymiz.
  if (document.visibilityState === 'hidden') return

  const now = Date.now()
  lastActivity = now

  if (now - lastWrite > WRITE_THROTTLE_MS) {
    lastWrite = now
    localStorage.setItem(STORAGE_KEY, String(now))
  }
}

export function startActivityTracking() {
  EVENTS.forEach((event) =>
    window.addEventListener(event, markActive, { passive: true, capture: true }),
  )
  // Tabga qaytilganda darhol yozib qo'yamiz.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      lastWrite = 0
      markActive()
    }
  })
}

export function msSinceLastActivity() {
  // Boshqa tabda yangilangan bo'lishi mumkin — saqlangan qiymatni ham hisobga olamiz.
  const newest = Math.max(lastActivity, readStored())
  return Date.now() - newest
}

export function isUserActive() {
  return msSinceLastActivity() < INACTIVITY_LIMIT_MS
}

/** Chiqishda hisobni tozalaymiz. */
export function clearActivity() {
  localStorage.removeItem(STORAGE_KEY)
  lastActivity = Date.now()
  lastWrite = 0
}
