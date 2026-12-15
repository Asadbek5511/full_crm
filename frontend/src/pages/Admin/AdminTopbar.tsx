import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { fileUrl } from '../../api'
import { useLang } from '../../i18n/useLang'
import { languages } from '../../i18n/dictionary'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import MenuOutlined from '@mui/icons-material/MenuOutlined'
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined'
import SettingsOutlined from '@mui/icons-material/SettingsOutlined'
import VerifiedOutlined from '@mui/icons-material/VerifiedOutlined'
import KeyboardArrowDownOutlined from '@mui/icons-material/KeyboardArrowDownOutlined'
import KeyboardReturnOutlined from '@mui/icons-material/KeyboardReturnOutlined'
import PersonOutlineOutlined from '@mui/icons-material/PersonOutlineOutlined'
import LogoutOutlined from '@mui/icons-material/LogoutOutlined'

export default function AdminTopbar({
  onMenu,
  name = 'Istamov Xurshid',
  role = 'Administrator',
  initials = 'IX',
  avatarSrc,
  panelLabel = 'Admin',
  profilePath = '/admin/profile',
  settingsPath,
  notifications = 2,
}: {
  onMenu?: () => void
  name?: string
  role?: string
  initials?: string
  avatarSrc?: string
  panelLabel?: string
  /** Panelga mos profil sahifasi (/admin, /mentor yoki /student). */
  profilePath?: string
  /** Berilsa — sozlamalar tugmasi shu yo'lga olib boradi. */
  settingsPath?: string
  notifications?: number
}) {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const { lang, setLang, t } = useLang()
  const [anchor, setAnchor] = useState<null | HTMLElement>(null)
  const [langAnchor, setLangAnchor] = useState<null | HTMLElement>(null)

  // Rasm sessiyada saqlanadi — shuning uchun yangilangach darrov ko'rinadi.
  const photo = fileUrl(user?.photo) ?? avatarSrc

  const close = () => setAnchor(null)

  const go = (path: string) => {
    close()
    navigate(path)
  }

  const handleLogout = () => {
    close()
    signOut()
    navigate('/login', { replace: true })
  }

  return (
    <header className="admin-topbar">
      <button
        type="button"
        className="admin-iconbtn admin-mobile-toggle"
        onClick={onMenu}
        aria-label={t('Menyu')}
      >
        <MenuOutlined />
      </button>

      <span className="admin-topbar__label">
        <VerifiedOutlined />
        {t(panelLabel)}
      </span>

      <div className="admin-topbar__right">
        <button
          type="button"
          className="admin-iconbtn admin-iconbtn--bell"
          aria-label={t('Bildirishnomalar')}
        >
          <NotificationsNoneOutlined />
          {notifications > 0 && <span className="admin-iconbtn__badge">{notifications}</span>}
        </button>

        <button
          type="button"
          className="admin-iconbtn admin-iconbtn--gear"
          aria-label={t('Sozlamalar')}
          onClick={settingsPath ? () => navigate(settingsPath) : undefined}
        >
          <SettingsOutlined />
        </button>

        <button
          type="button"
          className={`admin-lang${langAnchor ? ' admin-lang--open' : ''}`}
          onClick={(e) => setLangAnchor(e.currentTarget)}
          aria-haspopup="listbox"
          aria-expanded={Boolean(langAnchor)}
        >
          {languages.find((l) => l.code === lang)?.label}
          <KeyboardArrowDownOutlined sx={{ fontSize: 18 }} />
        </button>
        <Menu
          anchorEl={langAnchor}
          open={Boolean(langAnchor)}
          onClose={() => setLangAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{ paper: { className: 'admin-menu' } }}
        >
          {languages.map((item) => (
            <MenuItem
              key={item.code}
              selected={item.code === lang}
              onClick={() => {
                setLang(item.code)
                setLangAnchor(null)
              }}
            >
              {item.label}
            </MenuItem>
          ))}
        </Menu>

        <button
          type="button"
          className={`admin-profile${anchor ? ' admin-profile--open' : ''}`}
          onClick={(e) => setAnchor(e.currentTarget)}
          aria-haspopup="menu"
          aria-expanded={Boolean(anchor)}
        >
          <span className="admin-profile__avatar">
            {photo ? (
              <img src={photo} alt="" />
            ) : (
              (user?.fullname
                ? user.fullname.split(' ').map((p) => p[0]).slice(0, 2).join('')
                : initials)
            )}
          </span>
          <span className="admin-profile__name">
            <strong>{user?.fullname ?? name}</strong>
            <span>{user?.role ?? role}</span>
          </span>
          <KeyboardArrowDownOutlined className="admin-profile__caret" sx={{ fontSize: 18 }} />
        </button>

        <Menu
          anchorEl={anchor}
          open={Boolean(anchor)}
          onClose={close}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{ paper: { className: 'admin-menu admin-menu--danger' } }}
        >
          <MenuItem onClick={() => go('/')}>
            {t('Saytga qaytish')}
            <KeyboardReturnOutlined sx={{ fontSize: 20 }} />
          </MenuItem>
          <MenuItem onClick={() => go(profilePath)}>
            {t('Profil ma’lumotlari')}
            <PersonOutlineOutlined sx={{ fontSize: 20 }} />
          </MenuItem>
          <MenuItem onClick={handleLogout}>
            {t('Profildan chiqish')}
            <LogoutOutlined sx={{ fontSize: 20 }} />
          </MenuItem>
        </Menu>
      </div>
    </header>
  )
}
