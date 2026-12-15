import { Link as RouterLink } from 'react-router-dom'
import Button from '@mui/material/Button'

const cards = [
  {
    title: 'O’quvchimisiz?',
    text: 'Agarda o’quvchi bo’lsangiz bizning xalqaro darajadagi tajribali mentorlarimizga shogird bo’ling',
    cta: 'Boshlash',
    to: '/register',
  },
  {
    title: 'Mentormisiz?',
    text: 'Bizning mualliflar jamoamizga qo’shilib, o’z tajribangizni boshqalar bilan oson va qulay platforma orqali ulashing',
    cta: 'Qo’shilish',
    to: '/contact',
  },
]

export default function JoinUs() {
  return (
    <section className="lp-join">
      <div className="lp-container">
        <h2>Bizga qo’shiling</h2>
        <p className="lp-join__lead">
          Bizning safimizga nafaqat o’rganuvchi balki yetarlicha tajribangiz bo’lsa mentor sifatida
          ham qo’shilishingiz mumkin
        </p>
        <div className="lp-join__cards">
          {cards.map((c) => (
            <div key={c.title} className="lp-join__card">
              <h3>{c.title}</h3>
              <p>{c.text}</p>
              <Button
                component={RouterLink}
                to={c.to}
                variant="contained"
                sx={{ borderRadius: '8px', px: '24px', height: 48 }}
              >
                {c.cta}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
