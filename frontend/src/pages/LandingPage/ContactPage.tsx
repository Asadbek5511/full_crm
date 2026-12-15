import { useState } from 'react'
import { ThemeProvider } from '@mui/material/styles'
import LocalPhoneOutlined from '@mui/icons-material/LocalPhoneOutlined'
import EmailOutlined from '@mui/icons-material/EmailOutlined'
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined'
import KeyboardArrowDownOutlined from '@mui/icons-material/KeyboardArrowDownOutlined'
import theme from '../../theme'
import Navbar from './components/Navbar'
import SiteFooter from './components/SiteFooter'
import { useDarkMode } from './useDarkMode'
import './landing.css'
import './contact.css'

const HEADING = 'Savollaringiz bo’lsa murojaat qiling'

const contacts = [
  {
    icon: <LocalPhoneOutlined />,
    title: 'Telefon',
    value: '+998 99 999 99 99',
    href: 'tel:+998999999999',
  },
  {
    icon: <EmailOutlined />,
    title: 'Elektron pochta',
    value: 'info@itlive.uz',
    href: 'mailto:info@itlive.uz',
  },
  {
    icon: <LocationOnOutlined />,
    title: 'Manzil',
    value: 'Manzil shu yerda kiritiladi',
  },
]

export default function ContactPage() {
  const { dark, toggleDark } = useDarkMode()
  const [sent, setSent] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Backendda hozircha murojaat qabul qiladigan endpoint yo'q.
    setSent(true)
  }

  return (
    <ThemeProvider theme={theme}>
      <div className={`lp${dark ? ' lp--dark' : ''}`}>
        <Navbar dark={dark} onToggleDark={toggleDark} />

        <section className="ct-hero">
          <div className="lp-container">
            <span className="ct-eyebrow">Bog’lanish</span>
            <h1 className="ct-title">{HEADING}</h1>
          </div>
        </section>

        <div className="lp-container ct-body">
          <div className="ct-cards">
            {contacts.map((item) => (
              <article key={item.title} className="ct-card">
                <span className="ct-card__icon">{item.icon}</span>
                <h2 className="ct-card__title">{item.title}</h2>
                {item.href ? (
                  <a className="ct-card__value" href={item.href}>
                    {item.value}
                  </a>
                ) : (
                  <p className="ct-card__value">{item.value}</p>
                )}
              </article>
            ))}
          </div>

          <section className="ct-form-card">
            <div className="ct-form-card__head">
              <span className="ct-eyebrow">Bog’lanish</span>
              <h2 className="ct-title">{HEADING}</h2>
            </div>

            <form className="ct-form" onSubmit={handleSubmit}>
              <div className="ct-field">
                <label className="ct-label" htmlFor="ct-name">
                  F.I.Sh
                </label>
                <input id="ct-name" className="ct-input" placeholder="Kiriting" required />
              </div>

              <div className="ct-field">
                <label className="ct-label" htmlFor="ct-phone">
                  Telefon raqamingiz
                </label>
                <div className="ct-phone">
                  <span className="ct-phone__code">
                    Uz
                    <KeyboardArrowDownOutlined sx={{ fontSize: 18 }} />
                  </span>
                  <input
                    id="ct-phone"
                    className="ct-input ct-input--phone"
                    type="tel"
                    placeholder="+998"
                    required
                  />
                </div>
              </div>

              <div className="ct-field">
                <label className="ct-label" htmlFor="ct-message">
                  Xabar
                </label>
                <textarea id="ct-message" className="ct-input ct-textarea" rows={5} />
              </div>

              {sent && (
                <p className="ct-sent">Murojaatingiz qabul qilindi. Tez orada bog’lanamiz.</p>
              )}

              <button type="submit" className="ct-submit">
                Yuborish
              </button>
            </form>
          </section>
        </div>

        <SiteFooter />
      </div>
    </ThemeProvider>
  )
}
