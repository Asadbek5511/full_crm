import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  clearSession,
  isAccessTokenExpired,
  readSession,
  verifySession,
  writeSession,
  type StoredSession,
} from '../api/client'
import { isUserActive } from '../api/activity'
import type { SessionUser } from '../api/types'
import { AuthContext, type AuthValue } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(() => readSession()?.user ?? null)
  /** Saqlangan sessiya serverda tasdiqlanmaguncha panel chizilmaydi. */
  const [checking, setChecking] = useState(() => Boolean(readSession()))

  const signIn = useCallback((session: StoredSession) => {
    writeSession(session)
    setUser(session.user)
  }, [])

  const signOut = useCallback(() => {
    clearSession()
    setUser(null)
  }, [])

  // Ochilishda saqlangan sessiya serverda tekshiriladi — `localStorage` ni
  // qo'lda tahrirlab panelni ochib bo'lmaydi.
  useEffect(() => {
    if (!readSession()) return

    let cancelled = false

    void verifySession().then((valid) => {
      if (cancelled) return
      if (!valid) {
        clearSession()
        setUser(null)
      }
      setChecking(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  /**
   * Foydalanuvchi so'rov yubormasa ham sessiya o'zi tugashi kerak:
   * token muddati tugagan + saytga ancha vaqt tegilmagan bo'lsa chiqaramiz.
   * Faol foydalanuvchining tokeni esa birinchi so'rovda avtomatik yangilanadi.
   */
  useEffect(() => {
    if (!user) return

    const timer = setInterval(() => {
      if (isAccessTokenExpired() && !isUserActive()) {
        clearSession()
        setUser(null)
      }
    }, 30_000)

    return () => clearInterval(timer)
  }, [user])

  const value = useMemo<AuthValue>(
    () => ({ user, isAuthenticated: Boolean(user), checking, signIn, signOut }),
    [user, checking, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
