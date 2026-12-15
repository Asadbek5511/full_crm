import type { ReactNode } from 'react'
import CircularProgress from '@mui/material/CircularProgress'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { homePathForRole } from '../auth/context'
import type { Role } from '../api/types'

type PanelRole = 'admin' | 'mentor' | 'student'

/** Har bir panelga kirisha oladigan backend rollari. */
const allowedRoles: Record<PanelRole, Role[]> = {
  admin: ['ADMIN', 'SUPERADMIN'],
  mentor: ['TEACHER', 'ASSISTANT'],
  student: ['STUDENT'],
}

type RoleGuardProps = {
  allowedRole: PanelRole
  children: ReactNode
}

export default function RoleGuard({ allowedRole, children }: RoleGuardProps) {
  const { user, checking } = useAuth()
  const location = useLocation()

  // Sessiya tekshirilayotganda panelni ham, login sahifasini ham ko'rsatmaymiz.
  if (checking) {
    return (
      <div className="auth-checking" role="status" aria-live="polite">
        <CircularProgress size={28} />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (!allowedRoles[allowedRole].includes(user.role)) {
    // Noto'g'ri panel — foydalanuvchini o'z paneliga qaytaramiz.
    return <Navigate to={homePathForRole(user.role)} replace />
  }

  return <>{children}</>
}
