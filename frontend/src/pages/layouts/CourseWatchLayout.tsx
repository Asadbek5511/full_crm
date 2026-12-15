import { Outlet } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import RoleGuard from '../../components/RoleGuard'
import AdminTopbar from '../../pages/Admin/AdminTopbar'
import theme from '../../theme'
import studentPhoto from '../../assets/landing/mentor2.png'
import '../../pages/Admin/admin.css'

/**
 * Kursni tomosha qilish sahifasi to'liq ekranli — dizayndagidek chap navigatsiya
 * paneli (rail) yo'q, faqat yuqori topbar + ikki ustunli kontent.
 * `.admin` klassi ranglar tokenlari va topbar stillarini beradi.
 */
export default function CourseWatchLayout() {
  return (
    <RoleGuard allowedRole="student">
      <ThemeProvider theme={theme}>
        <div className="admin admin--norail">
          <div className="admin-main">
            <AdminTopbar
              panelLabel="Student"
              name="Ali Karimov"
              role="O‘quvchi"
              initials="AK"
              avatarSrc={studentPhoto}
              profilePath="/student/profile"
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
