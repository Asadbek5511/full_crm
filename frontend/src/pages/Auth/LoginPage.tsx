import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Button from '@mui/material/Button'
import { AuthField, AuthPasswordField } from './AuthField'
import { authButtonSx } from './authStyles'
import { authApi, apiErrorMessage, type LoginPayload } from '../../api'
import { useAuth } from '../../auth/useAuth'
import { homePathForRole } from '../../auth/context'

/**
 * Backendda har rol uchun alohida kirish endpointi bor va telefon raqamidan
 * qaysi rol ekanini bilib bo'lmaydi — shuning uchun ketma-ket urinib ko'ramiz.
 */
/** Interceptor `/login?reason=...` ko'rinishida yuboradi. */
const signOutReasons: Record<string, string> = {
  idle: 'Uzoq vaqt harakatsiz turganingiz uchun sessiya yakunlandi. Iltimos, qaytadan kiring.',
  expired: 'Sessiya muddati tugadi. Iltimos, qaytadan kiring.',
  invalid: 'Sessiya yaroqsiz bo‘lib qoldi. Iltimos, qaytadan kiring.',
}

const loginAttempts = [
  authApi.loginUser,
  authApi.loginTeacher,
  authApi.loginStudent,
  authApi.loginAssistant,
]

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuth()
  const [searchParams] = useSearchParams()
  const reason = signOutReasons[searchParams.get('reason') ?? '']

  const [contact, setContact] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const payload: LoginPayload = { contact: contact.trim(), password }
    let lastError: unknown = null

    for (const attempt of loginAttempts) {
      try {
        const session = await attempt(payload)
        signIn(session)
        const from = (location.state as { from?: string } | null)?.from
        navigate(from ?? homePathForRole(session.user.role), { replace: true })
        return
      } catch (err) {
        lastError = err
      }
    }

    setLoading(false)
    setError(apiErrorMessage(lastError) || 'Telefon raqam yoki parol noto‘g‘ri')
  }

  return (
    <form className="auth__form" onSubmit={handleSubmit}>
      <h1 className="auth__title">Kirish</h1>

      {reason && <p className="auth__notice">{reason}</p>}

      <div className="auth__fields">
        <AuthField
          label="Telefon"
          type="tel"
          placeholder="+998"
          autoComplete="tel"
          required
          value={contact}
          onChange={(e) => setContact(e.target.value)}
        />
        <div>
          <AuthPasswordField
            label="Parol"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="auth__forgot">
            <Link className="auth__link" to="/forgot-password">
              Parolni unutdingizmi?
            </Link>
          </p>
        </div>

        {error && <p className="auth__error">{error}</p>}

        <Button type="submit" variant="contained" fullWidth sx={authButtonSx} disabled={loading}>
          {loading ? 'Tekshirilmoqda…' : 'Kirish'}
        </Button>
      </div>

      <p className="auth__foot">
        Men hali ro’yxatdan o’tmadim!{' '}
        <Link className="auth__link" to="/register">
          Ro’yxatdan o’tish
        </Link>
      </p>
    </form>
  )
}
