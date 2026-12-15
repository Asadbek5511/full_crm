import { Link, NavLink, Outlet } from 'react-router-dom'

const publicLinks = [
  { to: '/', label: 'Landing' },
  { to: '/courses', label: 'Courses' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/login', label: 'Login' },
]

export default function PublicLayout() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">EduHub</div>
        <nav className="nav-links">
          {publicLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="content">
        <Outlet />
      </main>

      <footer className="footer">
        <p>Public portal • <Link to="/certificate/abc123">Verify certificate</Link></p>
      </footer>
    </div>
  )
}
