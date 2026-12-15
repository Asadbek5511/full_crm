import { useCallback, useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import Button from '@mui/material/Button'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import logo from '../../../assets/landing/logo.svg'
import logoOnDark from '../../../assets/landing/logo-ondark.svg'
import userIc from '../../../assets/landing/user.svg'
import moonIc from '../../../assets/landing/moon.svg'
import caretIc from '../../../assets/landing/polygon.svg'
import { useLang } from '../../../i18n/useLang'
import { languages } from '../../../i18n/dictionary'
import { useAuth } from '../../../auth/useAuth'
import { homePathForRole } from '../../../auth/context'
import { publicApi, type Category } from '../../../api'
import { useApi } from '../../../api/useApi'

/** Menyu havolalari — landing bo‘limlariga silliq scroll qiladi. */
const links = [
  { label: 'Asosiy', target: 'asosiy' },
  { label: 'Kurslar', target: 'kurslar' },
  { label: 'Biz haqimizda', target: 'biz-haqimizda' },
  { label: 'Bog’lanish', target: 'boglanish' },
]

type NavbarProps = {
  dark: boolean
  onToggleDark: () => void
}

export default function Navbar({ dark, onToggleDark }: NavbarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [active, setActive] = useState(0)
  const { lang, setLang, t } = useLang()
  const [langAnchor, setLangAnchor] = useState<null | HTMLElement>(null)
  const { user } = useAuth()

  const [coursesAnchor, setCoursesAnchor] = useState<null | HTMLElement>(null)

  // "Kurslar" ro'yxati uchun yo'nalishlar — dizayndagi ochiluvchi menyu.
  const categories = useApi<Category[]>(
    useCallback(() => publicApi.categories().catch(() => [] as Category[]), []),
  )

  const handleNavClick = (e: React.MouseEvent, index: number, target: string) => {
    e.preventDefault()
    setActive(index)

    // Boshqa sahifada bo'lsak, avval landingga qaytamiz — bo'limlar faqat o'sha yerda.
    if (location.pathname !== '/') {
      navigate(`/#${target}`)
      return
    }
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const openCourse = (categoryId?: number) => {
    setCoursesAnchor(null)
    navigate(categoryId ? `/courses?category=${categoryId}` : '/courses')
  }

  return (
    <header className="lp-nav">
      <div className="lp-container lp-nav__inner">
        <div className="lp-nav__left">
          <img className="lp-logo" src={dark ? logoOnDark : logo} alt="IT Live Academy" />
          <nav className="lp-nav__links">
            {links.map((link, i) =>
              link.target === 'kurslar' ? (
                <button
                  key={link.label}
                  type="button"
                  className={`lp-nav__link${i === active ? ' lp-nav__link--active' : ''}`}
                  aria-haspopup="menu"
                  onClick={(e) => {
                    setActive(i)
                    setCoursesAnchor(e.currentTarget)
                  }}
                >
                  {t(link.label)}
                </button>
              ) : (
                <a
                  key={link.label}
                  href={`#${link.target}`}
                  onClick={(e) => handleNavClick(e, i, link.target)}
                  className={`lp-nav__link${i === active ? ' lp-nav__link--active' : ''}`}
                >
                  {t(link.label)}
                </a>
              ),
            )}
          </nav>

          <Menu
            anchorEl={coursesAnchor}
            open={Boolean(coursesAnchor)}
            onClose={() => setCoursesAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          >
            <MenuItem onClick={() => openCourse()}>{t('Barcha kurslar')}</MenuItem>
            {(categories.data ?? []).map((c) => (
              <MenuItem key={c.id} onClick={() => openCourse(c.id)}>
                {c.name}
              </MenuItem>
            ))}
          </Menu>
        </div>

        <div className="lp-nav__right">
          <button
            type="button"
            className="lp-lang"
            aria-label="Tilni tanlash"
            aria-haspopup="listbox"
            onClick={(e) => setLangAnchor(e.currentTarget)}
          >
            <span className="lp-lang__badge">{languages.find((l) => l.code === lang)?.badge}</span>
            <img className="lp-lang__caret" src={caretIc} alt="" />
          </button>
          <Menu
            anchorEl={langAnchor}
            open={Boolean(langAnchor)}
            onClose={() => setLangAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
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
            className="lp-icon-btn"
            onClick={onToggleDark}
            aria-pressed={dark}
            aria-label={dark ? 'Kunduzgi rejim' : 'Tungi rejim'}
            title={dark ? 'Kunduzgi rejim' : 'Tungi rejim'}
          >
            <img src={moonIc} alt="" />
          </button>

          {/* Tizimga kirgan foydalanuvchini o'z paneliga qaytaradi. */}
          <Button
            component={RouterLink}
            to={user ? homePathForRole(user.role) : '/login'}
            variant="contained"
            className="lp-nav__cta"
            startIcon={<img className="lp-user-ic" src={userIc} alt="" />}
            sx={{ borderRadius: '8px', px: '20px', height: 48, whiteSpace: 'nowrap' }}
          >
            {user ? t('Kabinetga o’tish') : t('Kirish / Ro’yxatdan o’tish')}
          </Button>
        </div>
      </div>
    </header>
  )
}
