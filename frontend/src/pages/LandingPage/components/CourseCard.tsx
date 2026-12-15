import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import Rating from '@mui/material/Rating'
import FavoriteIcon from '@mui/icons-material/Favorite'
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import { fileUrl, type Course } from '../../../api'
import { courseGradient } from './techData'

export function formatPrice(price?: string | number) {
  if (price == null || price === '') return null
  const value = Number(price)
  if (Number.isNaN(value)) return String(price)
  // ru-RU uzilmas probel qo'yadi — oddiy probelga almashtiramiz.
  return value.toLocaleString('ru-RU').replace(/ /g, ' ')
}

/** Kategoriya yorlig'i rangi — nom bo'yicha barqaror tanlanadi. */
const badgeColors = ['#12b76a', '#f79009', '#7a5af8', '#ef4a5b', '#e94ec1', '#2e90fa', '#0ba5ec']

function badgeColor(name: string) {
  let sum = 0
  for (const ch of name) sum += ch.charCodeAt(0)
  return badgeColors[sum % badgeColors.length]
}

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

/** Mentor avatari — rasm ochilmasa bosh harflarga qaytadi. */
function MentorAvatar({ src, name }: { src?: string; name: string }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return <span className="lp-card__avatar lp-card__avatar--text">{initials(name)}</span>
  }

  return (
    <img className="lp-card__avatar" src={src} alt="" onError={() => setFailed(true)} />
  )
}

type CourseCardProps = {
  course: Course
  liked: boolean
  onToggleLike: () => void
}

/** Landing va "Kurslar" sahifasi uchun umumiy kurs kartasi. */
export default function CourseCard({ course, liked, onToggleLike }: CourseCardProps) {
  const photo = fileUrl(course.photo)
  const mentor = course.teacher
  const mentorPhoto = fileUrl(mentor?.photo ?? undefined)
  const category = course.category?.name
  const price = formatPrice(course.price)

  return (
    <article className="lp-card">
      <div className="lp-card__thumb" style={{ background: courseGradient(course.id) }}>
        {photo ? (
          <img className="lp-card__photo" src={photo} alt="" />
        ) : (
          <div className="lp-card__logo lp-card__logo--text">{course.name.slice(0, 2)}</div>
        )}

        {category && (
          <span className="lp-card__badge" style={{ background: badgeColor(category) }}>
            {category}
          </span>
        )}
      </div>

      <div className="lp-card__body">
        <div className="lp-card__mentor">
          <div className="lp-card__mentor-left">
            <MentorAvatar src={mentorPhoto} name={mentor?.fullname ?? 'IT Live'} />
            <span className="lp-card__mentor-name">{mentor?.fullname ?? 'IT Live Academy'}</span>
          </div>
          <button
            type="button"
            className={`lp-card__heart${liked ? ' lp-card__heart--on' : ''}`}
            onClick={onToggleLike}
            aria-pressed={liked}
            aria-label={liked ? 'Saralanganlardan olib tashlash' : 'Saralanganlarga qo’shish'}
          >
            {liked ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
          </button>
        </div>

        <RouterLink className="lp-card__link" to={`/courses/${course.id}`}>
          <h3 className="lp-card__title">{course.name}</h3>
          <p className="lp-card__desc">{course.description ?? ''}</p>
        </RouterLink>

        <div className="lp-card__reviews">
          <Rating
            value={4.5}
            precision={0.5}
            readOnly
            size="small"
            sx={{ color: '#FCB823', fontSize: 18 }}
          />
          <span className="lp-card__rating">(4.5)</span>
        </div>

        <div className="lp-card__divider" />

        <div className="lp-card__price">
          <span className="lp-card__price-label">Kurs narxi:</span>
          <span className="lp-card__price-value">
            {price ? (
              <>
                {price} <em>UZS</em>
              </>
            ) : (
              'Narx kelishilgan'
            )}
          </span>
        </div>
      </div>
    </article>
  )
}
