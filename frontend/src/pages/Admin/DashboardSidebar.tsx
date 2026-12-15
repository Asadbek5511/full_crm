import { useEffect, useState } from 'react'
import { useLang } from '../../i18n/useLang'
import { NavLink, useLocation } from 'react-router-dom'
import KeyboardArrowDownOutlined from '@mui/icons-material/KeyboardArrowDownOutlined'
import logo from '../../assets/landing/logo-ondark.svg'
import { isNavGroup, type NavConfig, type NavGroup } from './navTypes'

function SidebarToggleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M9 4V20M15 10L13 12L15 14M4 6C4 5.46957 4.21071 4.96086 4.58579 4.58579C4.96086 4.21071 5.46957 4 6 4H18C18.5304 4 19.0391 4.21071 19.4142 4.58579C19.7893 4.96086 20 5.46957 20 6V18C20 18.5304 19.7893 19.0391 19.4142 19.4142C19.0391 19.7893 18.5304 20 18 20H6C5.46957 20 4.96086 19.7893 4.58579 19.4142C4.21071 19.0391 4 18.5304 4 18V6Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Group({ group, onNavigate }: { group: NavGroup; onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const { t } = useLang()
  const hasActiveChild = group.children.some((c) => pathname === c.to)
  const [open, setOpen] = useState(hasActiveChild)

  // Boshqa yo'lga o'tilganda tegishli guruh o'zi ochiladi.
  useEffect(() => {
    if (hasActiveChild) setOpen(true)
  }, [hasActiveChild])

  const label = t(group.label)

  return (
    <div className={`admin-navgroup${open ? ' admin-navgroup--open' : ''}`}>
      <button
        type="button"
        className={`admin-nav__item${hasActiveChild && !open ? ' active' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        data-title={label}
      >
        {group.icon}
        <span>{label}</span>
        <KeyboardArrowDownOutlined className="admin-nav__chevron" />
      </button>

      {/* grid-rows 0fr → 1fr: balandlikni o'lchamasdan silliq ochiladi */}
      <div className="admin-navgroup__wrap">
        <div className="admin-navgroup__children">
          {group.children.map((c) => (
            <NavLink
              key={c.to}
              to={c.to}
              onClick={onNavigate}
              tabIndex={open ? undefined : -1}
              className={({ isActive }) =>
                `admin-nav__item admin-nav__child${isActive ? ' active' : ''}`
              }
            >
              <span>{t(c.label)}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function DashboardSidebar({
  nav,
  onToggle,
  onNavigate,
}: {
  nav: NavConfig
  onToggle?: () => void
  onNavigate?: () => void
}) {
  const { t } = useLang()

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__logo">
        <img src={logo} alt="IT Live Academy" />
        <button
          type="button"
          className="admin-sidebar__toggle"
          onClick={onToggle}
          aria-label="Panelni yig‘ish"
          title="Panelni yig‘ish"
        >
          <SidebarToggleIcon />
        </button>
      </div>

      <nav className="admin-nav">
        <div className="admin-sidebar__section">{t(nav.sectionLabel)}</div>
        {nav.entries.map((entry, i) =>
          isNavGroup(entry) ? (
            <Group key={i} group={entry} onNavigate={onNavigate} />
          ) : (
            <NavLink
              key={entry.to}
              to={entry.to}
              onClick={onNavigate}
              data-title={t(entry.label)}
              className={({ isActive }) => `admin-nav__item${isActive ? ' active' : ''}`}
            >
              {entry.icon}
              <span>{t(entry.label)}</span>
            </NavLink>
          ),
        )}
      </nav>
    </aside>
  )
}
