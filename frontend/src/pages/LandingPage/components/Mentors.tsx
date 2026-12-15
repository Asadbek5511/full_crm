import { useCallback } from 'react'
import { fileUrl, publicApi, type PublicTeacher } from '../../../api'
import { useApi } from '../../../api/useApi'
import icTelegram from '../../../assets/landing/ic-telegram.svg'
import icInstagram1 from '../../../assets/landing/ic-instagram1.svg'
import icInstagram2 from '../../../assets/landing/ic-instagram2.svg'
import icFacebook from '../../../assets/landing/ic-facebook.svg'
import icLinkedin from '../../../assets/landing/ic-linkedin.svg'
import icGithub from '../../../assets/landing/ic-github.svg'

/**
 * Lenta uzluksiz aylanishi uchun ro'yxat ikki marta chiziladi va CSS uni
 * `-50%` ga suradi. Mentor kam bo'lsa (masalan 2 ta) yarim lenta ekran
 * kengligiga yetmaydi va aylanishda bo'sh joy ko'rinadi — shuning uchun
 * avval ro'yxatni keng ekranni to'ldiradigan darajada takrorlaymiz.
 * Karta 320px + 24px oraliq = 344px.
 */
const CARD_WIDTH = 344
const MIN_TRACK_WIDTH = 2000

/** Ijtimoiy tarmoq havolasi — profilda ko'rsatilgani chiqadi, qolgani yo'q. */
type SocialLink = { key: string; href: string; label: string; icon: string }

function socialLinks(mentor: PublicTeacher): SocialLink[] {
  const raw: [string, string | null | undefined, string][] = [
    ['telegram', mentor.telegram, 'Telegram'],
    ['facebook', mentor.facebook, 'Facebook'],
    ['linkedin', mentor.linkedin, 'LinkedIn'],
    ['github', mentor.github, 'GitHub'],
  ]

  const icons: Record<string, string> = {
    telegram: icTelegram,
    facebook: icFacebook,
    linkedin: icLinkedin,
    github: icGithub,
  }

  return raw
    .filter(([, value]) => Boolean(value?.trim()))
    .map(([key, value, label]) => ({
      key,
      href: normalizeUrl(value as string),
      label,
      icon: icons[key],
    }))
}

/**
 * Admin havolani to'liq URL sifatida ham (`https://t.me/user`), shunchaki
 * foydalanuvchi nomi sifatida ham (`@user`) kiritishi mumkin.
 */
function normalizeUrl(value: string): string {
  const v = value.trim()
  if (/^https?:\/\//i.test(v)) return v
  if (v.startsWith('@')) return `https://t.me/${v.slice(1)}`
  return `https://${v}`
}

function Social({ mentor, clone }: { mentor: PublicTeacher; clone: boolean }) {
  const links = socialLinks(mentor)
  const instagram = mentor.instagram?.trim()

  if (links.length === 0 && !instagram) return null

  return (
    <div className="lp-mentor__social">
      {links.map((l) => (
        <a
          key={l.key}
          href={l.href}
          target="_blank"
          rel="noreferrer noopener"
          tabIndex={clone ? -1 : undefined}
          aria-label={clone ? undefined : `${mentor.fullname} — ${l.label}`}
          aria-hidden={clone || undefined}
        >
          <img src={l.icon} alt="" />
        </a>
      ))}

      {/* Instagram ikonkasi ikki qatlamdan iborat (ramka + obyektiv). */}
      {instagram && (
        <a
          href={normalizeUrl(instagram)}
          target="_blank"
          rel="noreferrer noopener"
          tabIndex={clone ? -1 : undefined}
          aria-label={clone ? undefined : `${mentor.fullname} — Instagram`}
          aria-hidden={clone || undefined}
        >
          <span style={{ position: 'relative', width: 24, height: 24, display: 'inline-block' }}>
            <img
              src={icInstagram1}
              alt=""
              style={{ position: 'absolute', inset: '12.5%', width: '75%', height: '75%' }}
            />
            <img
              src={icInstagram2}
              alt=""
              style={{ position: 'absolute', inset: '25.8% 25.1% 30.7% 30.7%' }}
            />
          </span>
        </a>
      )}
    </div>
  )
}

function MentorCard({ mentor, clone }: { mentor: PublicTeacher; clone: boolean }) {
  const photo = fileUrl(mentor.photo ?? undefined)

  return (
    <div className="lp-mentor" tabIndex={clone ? -1 : 0} aria-hidden={clone || undefined}>
      {photo ? (
        <img src={photo} alt={clone ? '' : mentor.fullname} loading="lazy" />
      ) : (
        // Rasm yuklanmagan mentor — ism bosh harflari.
        <span className="lp-mentor__ph" aria-hidden="true">
          {mentor.fullname
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((w) => w[0])
            .join('')
            .toUpperCase()}
        </span>
      )}

      <div className="lp-mentor__info">
        <div>
          <div className="lp-mentor__name">{mentor.fullname}</div>
          <div className="lp-mentor__role">{mentor.profession || 'Mentor'}</div>
        </div>
        <Social mentor={mentor} clone={clone} />
      </div>
    </div>
  )
}

export default function Mentors() {
  const teachers = useApi<PublicTeacher[]>(useCallback(() => publicApi.teachers(), []))
  const list = teachers.data ?? []

  // Backend javob bermasa yoki hali bironta mentor qo'shilmagan bo'lsa, bo'lim
  // butunlay chiqmaydi — landingda o'ylab topilgan odamlar turmasligi kerak.
  if (!teachers.loading && list.length === 0) return null

  const copies = Math.max(1, Math.ceil(MIN_TRACK_WIDTH / (CARD_WIDTH * Math.max(list.length, 1))))
  const half = Array.from({ length: copies }, () => list).flat()

  return (
    <section className="lp-mentors">
      <div className="lp-container">
        <div className="lp-section-title">
          <h2>Tajribali Mentorlar</h2>
          <p>Barcha kurslarimiz tajribali mentorlar tomonidan tayyorlangan</p>
        </div>
      </div>

      <div className="lp-mentors__marquee">
        {teachers.loading ? (
          // Yuklanayotganda sahifa "sakramasligi" uchun bo'sh kartalar.
          <div className="lp-mentors__track lp-mentors__track--static">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="lp-mentor lp-mentor--skeleton" />
            ))}
          </div>
        ) : (
          <div className="lp-mentors__track">
            {/* Birinchi nusxadan keyingi takrorlar ham "clone": ekran o'quvchi
                bir mentorni bir necha marta o'qib bermasligi uchun. */}
            {half.map((m, i) => (
              <MentorCard key={`a${i}-${m.id}`} mentor={m} clone={i >= list.length} />
            ))}
            {half.map((m, i) => (
              <MentorCard key={`b${i}-${m.id}`} mentor={m} clone />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
