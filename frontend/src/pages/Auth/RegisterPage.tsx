import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '@mui/material/Button'
import { AuthField, AuthPasswordField } from './AuthField'
import { authButtonSx } from './authStyles'
import { authApi, apiErrorMessage } from '../../api'
import { useAuth } from '../../auth/useAuth'
import { homePathForRole } from '../../auth/context'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { signIn } = useAuth()

  const [fullname, setFullname] = useState('')
  const [contact, setContact] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) {
      setError('Parollar mos kelmadi')
      return
    }

    setError('')
    setLoading(true)
    try {
      const session = await authApi.register({
        fullname: fullname.trim(),
        email: email.trim(),
        contact: contact.trim(),
        password,
      })
      signIn(session)
      navigate(homePathForRole(session.user.role), { replace: true })
    } catch (err) {
      setError(apiErrorMessage(err))
      setLoading(false)
    }
  }

  return (
    <form className="auth__form" onSubmit={handleSubmit}>
      <h1 className="auth__title">Ro’yxatdan o’tish</h1>

      <div className="auth__fields">
        <AuthField
          label="F.I.Sh"
          placeholder="Kiriting"
          autoComplete="name"
          required
          value={fullname}
          onChange={(e) => setFullname(e.target.value)}
        />
        <AuthField
          label="Email"
          type="email"
          placeholder="you@itlive.uz"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <AuthField
          label="Telefon"
          type="tel"
          placeholder="+998"
          autoComplete="tel"
          required
          value={contact}
          onChange={(e) => setContact(e.target.value)}
        />
        <AuthPasswordField
          label="Parol"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <AuthPasswordField
          label="Parolni takrorlang"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />

        {error && <p className="auth__error">{error}</p>}

        <Button type="submit" variant="contained" fullWidth sx={authButtonSx} disabled={loading}>
          {loading ? 'Yuborilmoqda…' : 'Ro’yxatdan o’tish'}
        </Button>
      </div>

      <p className="auth__foot">
        Men ro’yxatdan o’tganman!{' '}
        <Link className="auth__link" to="/login">
          Kirish
        </Link>
      </p>
    </form>
  )
}
