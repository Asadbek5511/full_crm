import Button from '@mui/material/Button'
import { Link as RouterLink } from 'react-router-dom'
import heroImg from '../../../assets/landing/hero.svg'

export default function Hero() {
  return (
    <section className="lp-hero">
      <span className="lp-hero__blob lp-hero__blob--1" />
      <span className="lp-hero__blob lp-hero__blob--2" />
      <div className="lp-container lp-hero__inner">
        <div className="lp-hero__text">
          <h1 className="lp-hero__title">
            <span className="grad">Kelajak kasblarini</span> biz bilan o’rganing!
          </h1>
          <p className="lp-hero__subtitle">
            Tekinga o‘qib, pul ishlashga nima deysiz? Ishonmayapsizmi? Biz buni isbotlaymiz.
            Hammasi o‘zingizga bog‘liq.
          </p>
          <Button
            component={RouterLink}
            to="/courses"
            variant="contained"
            sx={{ borderRadius: '50px', px: '20px', py: '14px', minWidth: 200 }}
          >
            Kurslar bilan tanishish
          </Button>
        </div>
        <img className="lp-hero__illustration" src={heroImg} alt="Learning illustration" />
      </div>
    </section>
  )
}
