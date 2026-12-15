import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '@mui/material/Button'
import { AuthPasswordField } from './AuthField'
import { authButtonSx } from './authStyles'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) {
      setError('Parollar mos kelmadi')
      return
    }
    setError('')
    navigate('/login')
  }

  return (
    <form className="auth__form" onSubmit={handleSubmit}>
      <h1 className="auth__title">Parolni tiklash</h1>

      <div className="auth__fields">
        <AuthPasswordField
          label="Yangi parolni kiriting"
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

        <Button type="submit" variant="contained" fullWidth sx={authButtonSx}>
          Saqlash
        </Button>
      </div>
    </form>
  )
}
