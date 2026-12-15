import { createContext } from 'react'
import type { StoredSession } from '../api/client'
import type { Role, SessionUser } from '../api/types'

export type AuthValue = {
  user: SessionUser | null
  isAuthenticated: boolean
  /** Saqlangan sessiya hali serverda tekshirilmoqda. */
  checking: boolean
  signIn: (session: StoredSession) => void
  signOut: () => void
}

export const AuthContext = createContext<AuthValue | null>(null)

/** Rol -> panelning bosh sahifasi. */
export function homePathForRole(role: Role | undefined): string {
  switch (role) {
    case 'ADMIN':
    case 'SUPERADMIN':
      return '/admin/dashboard'
    case 'TEACHER':
    case 'ASSISTANT':
      return '/mentor/dashboard'
    case 'STUDENT':
      return '/student/my-courses'
    default:
      return '/login'
  }
}
