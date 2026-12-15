import { Link, useNavigate } from 'react-router-dom'
import Button from '@mui/material/Button'
import { AuthField } from './AuthField'
import { authButtonSx } from './authStyles'

export default function ForgotPasswordPage() {
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    navigate('/verify-code')
  }

  return (
    <form className="auth__form" onSubmit={handleSubmit}>
      <h1 className="auth__title">Parolni unutdingizmi?</h1>

      <div className="auth__fields">
        <AuthField label="Telefon" type="tel" placeholder="+998" autoComplete="tel" required />

        <Button type="submit" variant="contained" fullWidth sx={authButtonSx}>
          Kodni yuborish
        </Button>
      </div>

      <p className="auth__foot">
        <Link className="auth__link" to="/login">
          Kirish sahifasiga qaytish
        </Link>
      </p>
    </form>
  )
}
