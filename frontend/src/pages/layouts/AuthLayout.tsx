import { Link, Outlet } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import theme from '../../theme'
import logo from '../../assets/landing/logo.svg'
import '../../pages/Auth/auth.css'

export default function AuthLayout() {
  return (
    <ThemeProvider theme={theme}>
      <div className="auth">
        <div className="auth__main">
          <Link className="auth__logo-link" to="/">
            <img className="auth__logo" src={logo} alt="IT Live Academy" />
          </Link>

          <div className="auth__body">
            <Outlet />
          </div>

          <p className="auth__copy">© IT Live Academy</p>
        </div>

        {/* O‘ng tomondagi rasm: public/loginRegister.svg — public ildizdan xizmat qiladi. */}
        <div className="auth__aside" aria-hidden="true">
          <img
            src="/loginRegister.svg"
            alt=""
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
        </div>
      </div>
    </ThemeProvider>
  )
}
