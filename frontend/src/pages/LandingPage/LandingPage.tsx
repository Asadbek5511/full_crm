import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import theme from '../../theme'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Courses from './components/Courses'
import JoinUs from './components/JoinUs'
import MapBanner from './components/MapBanner'
import Mentors from './components/Mentors'
import Testimonials from './components/Testimonials'
import SiteFooter from './components/SiteFooter'
import { useDarkMode } from './useDarkMode'
import './landing.css'

export default function LandingPage() {
  const { dark, toggleDark } = useDarkMode()
  const { hash } = useLocation()

  // Boshqa sahifadan `/#kurslar` ko'rinishida kelinganda o'sha bo'limga o'tamiz.
  useEffect(() => {
    if (!hash) return
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [hash])

  return (
    <ThemeProvider theme={theme}>
      <div className={`lp${dark ? ' lp--dark' : ''}`}>
        <Navbar dark={dark} onToggleDark={toggleDark} />
        <div id="asosiy">
          <Hero />
        </div>
        <div id="kurslar">
          <Courses />
        </div>
        <JoinUs />
        <MapBanner />
        <div id="biz-haqimizda">
          <Mentors />
        </div>
        <Testimonials />
        <div id="boglanish">
          <SiteFooter />
        </div>
      </div>
    </ThemeProvider>
  )
}
