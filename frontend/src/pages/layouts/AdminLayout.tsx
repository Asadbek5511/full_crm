import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import RoleGuard from '../../components/RoleGuard'
import DashboardSidebar from '../../pages/Admin/DashboardSidebar'
import AdminTopbar from '../../pages/Admin/AdminTopbar'
import { adminNavConfig } from '../../pages/Admin/adminNav'
import theme from '../../theme'
import '../../pages/Admin/admin.css'

export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const { pathname } = useLocation()

  const handleSidebarToggle = () => {
    if (window.matchMedia('(max-width: 900px)').matches) setMenuOpen(false)
    else setCollapsed((v) => !v)
  }

  return (
    <RoleGuard allowedRole="admin">
      <ThemeProvider theme={theme}>
        <div
          className={`admin${menuOpen ? ' admin--menu-open' : ''}${collapsed ? ' admin--collapsed' : ''}`}
        >
          <DashboardSidebar
            nav={adminNavConfig}
            onToggle={handleSidebarToggle}
            onNavigate={() => setMenuOpen(false)}
          />
          {/* Mobil menyu ochiq bo'lganda orqa fon — bosilsa yopiladi. */}
          <button
            type="button"
            className="admin-backdrop"
            aria-label="Menyuni yopish"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
          />
          <div className="admin-main">
            <AdminTopbar
              onMenu={() => setMenuOpen((v) => !v)}
              panelLabel="Admin"
              settingsPath="/admin/profile"
            />
            {/* key — sahifa almashganda kirish animatsiyasi qayta ishga tushadi. */}
            <main className="admin-content" key={pathname}>
              <Outlet />
            </main>
          </div>
        </div>
      </ThemeProvider>
    </RoleGuard>
  )
}
