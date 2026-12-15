import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import RoleGuard from '../../components/RoleGuard'
import DashboardSidebar from '../../pages/Admin/DashboardSidebar'
import AdminTopbar from '../../pages/Admin/AdminTopbar'
import { mentorNavConfig } from '../../pages/Mentor/mentorNav'
import theme from '../../theme'
import '../../pages/Admin/admin.css'

export default function MentorLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const handleSidebarToggle = () => {
    if (window.matchMedia('(max-width: 900px)').matches) setMenuOpen(false)
    else setCollapsed((v) => !v)
  }

  return (
    <RoleGuard allowedRole="mentor">
      <ThemeProvider theme={theme}>
        <div className={`admin${menuOpen ? ' admin--menu-open' : ''}${collapsed ? ' admin--collapsed' : ''}`}>
          <DashboardSidebar
            nav={mentorNavConfig}
            onToggle={handleSidebarToggle}
            onNavigate={() => setMenuOpen(false)}
          />
          <div className="admin-main">
            <AdminTopbar
              onMenu={() => setMenuOpen((v) => !v)}
              panelLabel="Mentor"
              profilePath="/mentor/profile"
            />
            <main className="admin-content">
              <Outlet />
            </main>
          </div>
        </div>
      </ThemeProvider>
    </RoleGuard>
  )
}
