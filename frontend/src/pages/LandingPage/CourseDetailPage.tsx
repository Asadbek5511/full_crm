import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Rating from '@mui/material/Rating'
import IconButton from '@mui/material/IconButton'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import PersonOutlineIcon from '@mui/icons-material/PersonOutline'
import BarChartIcon from '@mui/icons-material/BarChart'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import SendIcon from '@mui/icons-material/Send'
import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt'
import theme from '../../theme'
import Navbar from './components/Navbar'
import SiteFooter from './components/SiteFooter'
import { courseGradient } from './components/techData'
import {
  apiErrorMessage,
  commentsApi,
  fileUrl,
  publicApi,
  type Comment,
  type PublicSection,
} from '../../api'
import { useApi } from '../../api/useApi'
import { useAuth } from '../../auth/useAuth'
import { useDarkMode } from './useDarkMode'
import PurchaseDialog from './components/PurchaseDialog'
import './landing.css'
import './courseDetail.css'

function formatPrice(price?: string | number) {
  if (price == null || price === '') return 'Narx kelishilgan'
  const value = Number(price)
  if (Number.isNaN(value)) return String(price)
  // ru-RU uzilmas probel qo'yadi — oddiy probelga almashtiramiz.
  return `${value.toLocaleString('ru-RU').replace(/\u00a0/g, ' ')} UZS`
}

/** Bo'lim va uning darslari — video havolasi faqat sotib olgandan keyin ochiladi. */
function CurriculumSection({
  section,
  defaultOpen,
}: {
  section: PublicSection
  defaultOpen: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className={`cd-acc__item${open ? ' cd-acc__item--open' : ''}`}>
      <button
        type="button"
        className="cd-acc__head"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span>
          {section.name}
          <em className="cd-acc__meta">
            {section.lessons_count} dars · {section.duration_minutes} daqiqa
          </em>
        </span>
        <ExpandMoreIcon className="cd-acc__caret" fontSize="small" />
      </button>

      {open && (
        <ul className="cd-acc__lessons">
          {section.lessons.length === 0 ? (
            <li className="cd-lesson">
              <span className="cd-lesson__icon">
                <LockOutlinedIcon sx={{ fontSize: 15 }} />
              </span>
              <span className="cd-lesson__title">Bu bo‘limga darslar hali qo‘shilmagan</span>
            </li>
          ) : (
            section.lessons.map((lesson) => (
              <li key={lesson.id} className="cd-lesson">
                <span className="cd-lesson__icon">
                  <LockOutlinedIcon sx={{ fontSize: 15 }} />
                </span>
                <span className="cd-lesson__title">{lesson.title}</span>
                <span className="cd-lesson__time">{lesson.duration_minutes} daq</span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  )
}

/** Bitta izoh va uning javoblari. */
function CommentItem({
  comment,
  canReact,
  onReact,
}: {
  comment: Comment
  canReact: boolean
  onReact: (id: number) => void
}) {
  return (
    <li className="cd-comment">
      <span className="cd-avatar" aria-hidden="true" />
      <div className="cd-comment__body">
        <strong>{comment.student?.fullname ?? 'O‘quvchi'}</strong>
        <p>{comment.text}</p>
        <div className="cd-comment__actions">
          <button type="button" disabled={!canReact} onClick={() => onReact(comment.id)}>
            <ThumbUpOffAltIcon sx={{ fontSize: 16 }} />
            {comment.likes}
          </button>
          <span className="cd-comment__date">
            {new Date(comment.created_at).toLocaleDateString('ru-RU')}
          </span>
        </div>

        {comment.replies && comment.replies.length > 0 && (
          <ul className="cd-comment__replies">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                canReact={canReact}
                onReact={onReact}
              />
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}

export default function CourseDetailPage() {
  const { id } = useParams()
  const { dark, toggleDark } = useDarkMode()

  const { user } = useAuth()
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [commentError, setCommentError] = useState('')
  const [buyOpen, setBuyOpen] = useState(false)

  const course = useApi(useCallback(() => publicApi.course(id!), [id]), [id])
  const comments = useApi<Comment[]>(
    useCallback(() => commentsApi.byCourse(id!).catch(() => [] as Comment[]), [id]),
    [id],
  )

  const isStudent = user?.role === 'STUDENT'

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim() || !id) return

    setSending(true)
    setCommentError('')
    try {
      await commentsApi.create({ courseId: Number(id), text: text.trim() })
      setText('')
      comments.reload()
    } catch (err) {
      setCommentError(apiErrorMessage(err))
    } finally {
      setSending(false)
    }
  }

  const handleReact = async (commentId: number) => {
    try {
      await commentsApi.react(commentId, 'LIKE')
      comments.reload()
    } catch (err) {
      setCommentError(apiErrorMessage(err))
    }
  }

  const shell = (children: React.ReactNode) => (
    <ThemeProvider theme={theme}>
      <div className={`lp${dark ? ' lp--dark' : ''}`}>
        <Navbar dark={dark} onToggleDark={toggleDark} />
        {children}
        <SiteFooter />
      </div>
    </ThemeProvider>
  )

  if (course.loading) {
    return shell(
      <div className="lp-container cd-missing">
        <CircularProgress size={28} />
      </div>,
    )
  }

  if (course.error || !course.data) {
    return shell(
      <div className="lp-container cd-missing">
        <h1>Kurs topilmadi</h1>
        <p>{course.error ?? 'Havola noto‘g‘ri bo‘lishi mumkin.'}</p>
        <Button component={Link} to="/courses" variant="contained">
          Barcha kurslar
        </Button>
      </div>,
    )
  }

  const data = course.data
  const courseSections = data.sections ?? []
  const commentList = comments.data ?? []
  const photo = fileUrl(data.photo)

  return shell(
    <>
      <section className="cd-hero">
        <div className="lp-container">
          <div className="cd-hero__text">
            <h1>{data.name}</h1>
            <p>{data.description}</p>
            <div className="cd-hero__meta">
              {data.duration_hours != null && (
                <span>
                  <AccessTimeIcon sx={{ fontSize: 16 }} />
                  {data.duration_hours} soat
                </span>
              )}
              {data.duration_month != null && (
                <span>
                  <BarChartIcon sx={{ fontSize: 16 }} />
                  {data.duration_month} oy
                </span>
              )}
              <span>
                <PersonOutlineIcon sx={{ fontSize: 16 }} />
                {data.status === 'ACTIVE' ? 'Faol kurs' : 'Faol emas'}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="lp-container cd-body">
        <div className="cd-main">
          <div className="cd-acc">
            {courseSections.length === 0 ? (
              <div className="cd-acc__item">
                <div className="cd-acc__head">Bu kurs uchun bo‘limlar hali qo‘shilmagan</div>
              </div>
            ) : (
              courseSections.map((section, i) => (
                <CurriculumSection key={section.id} section={section} defaultOpen={i === 0} />
              ))
            )}
          </div>

          <section className="cd-comments">
            <h2>Muhokamalar soni: {commentList.length} ta</h2>

            {isStudent ? (
              <form className="cd-comments__form" onSubmit={handleComment}>
                <span className="cd-avatar" aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Fikringizni yozib qoldiring"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  disabled={sending}
                />
                <IconButton type="submit" size="small" aria-label="Yuborish" disabled={sending}>
                  <SendIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </form>
            ) : (
              <p className="cd-comments__hint">
                Izoh qoldirish uchun <Link to="/login">tizimga kiring</Link>.
              </p>
            )}

            {commentError && <p className="cd-comments__error">{commentError}</p>}

            <ul className="cd-comments__list">
              {commentList.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  canReact={isStudent}
                  onReact={handleReact}
                />
              ))}
            </ul>
          </section>
        </div>

        <aside className="cd-side">
          <div className="cd-card">
            <div className="cd-card__thumb" style={{ background: courseGradient(data.id) }}>
              {photo ? (
                <img className="cd-card__photo" src={photo} alt="" />
              ) : (
                <div className="cd-card__logo cd-card__logo--text">{data.name.slice(0, 2)}</div>
              )}
            </div>
            <div className="cd-card__body">
              <div className="cd-card__price">{formatPrice(data.price)}</div>
              <p className="cd-card__desc">{data.description}</p>
              <div className="cd-card__rating">
                <Rating
                  value={4.5}
                  precision={0.5}
                  readOnly
                  size="small"
                  sx={{ color: '#FCB823', fontSize: 18 }}
                />
                <span>(4.5)</span>
              </div>
              <button type="button" className="cd-buy" onClick={() => setBuyOpen(true)}>
                Sotib olish
              </button>
            </div>
          </div>
        </aside>
      </div>

      <PurchaseDialog
        open={buyOpen}
        courseId={data.id}
        dark={dark}
        onClose={() => setBuyOpen(false)}
      />
    </>,
  )
}
