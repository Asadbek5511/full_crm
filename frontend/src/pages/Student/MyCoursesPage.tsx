import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import Button from '@mui/material/Button'
import Rating from '@mui/material/Rating'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import PlayCircleOutlineOutlined from '@mui/icons-material/PlayCircleOutlineOutlined'
import PersonOutlineOutlined from '@mui/icons-material/PersonOutlineOutlined'
import { PageHeader, DataState } from '../Admin/adminUi'
import { techGradient, courseGradient } from '../LandingPage/components/techData'
import { getPurchasedCourses, countLessons } from './purchasedCourses'
import { fileUrl, studentSelfApi, type MyCourse } from '../../api'
import { useApi } from '../../api/useApi'
import { useAuth } from '../../auth/useAuth'
import { useLang } from '../../i18n/useLang'
import { courseProgress } from './progress'
import './myCourses.css'

/** Ekranda ko'rsatiladigan karta — backend to'lovidan yoki demo mock'dan. */
type CourseCard = {
  key: string
  watchId: number | string
  title: string
  /** Kurs muqovasi. Bo'lmasa gradient + kurs nomining bosh harflari chiqadi. */
  cover?: string
  /** Muqova o'rnidagi zaxira fon — mock kurslarda texnologiyadan, aks holda id'dan. */
  gradient: string
  mentorName?: string
  meta: string
  rating?: number
  /** To'lov orqali emas, guruhga biriktirilgani uchun ochilgan kurs. */
  viaGroup?: boolean
}

export default function MyCoursesPage() {
  const { t } = useLang()
  const { user } = useAuth()

  // Sotib olingan (PAID) kurslar backenddan keladi — kartalar shundan quriladi.
  // Mock faqat ikki narsa uchun: backend ishlamaganda demo va kursning
  // "bezak" ma'lumotlari (mentor, reyting) — bular hali DB'da yo'q.
  const courses = useApi<MyCourse[]>(useCallback(() => studentSelfApi.myCourses(), []))
  const offline = Boolean(courses.error) || courses.data == null

  const purchased: CourseCard[] = offline
    ? getPurchasedCourses(user?.contact).map((c) => ({
        key: c.slug,
        watchId: c.backendId,
        title: c.title,
        gradient: techGradient[c.tech],
        mentorName: c.mentor.name,
        meta: `${countLessons(c)} ${t('ta dars')}`,
        rating: c.rating,
      }))
    : courses.data!.map((c) => ({
        key: String(c.id),
        watchId: c.id,
        title: c.name,
        cover: fileUrl(c.photo),
        // Rasm yuklanmagan kursda fon rangi id'dan keladi — mock jadvalga bog'liq emas.
        gradient: courseGradient(c.id),
        mentorName: c.teacher?.fullname,
        meta: `${c.sections_count ?? 0} ${t('ta bo‘lim')}`,
        rating: c.rating ?? undefined,
        viaGroup: !c.purchase,
      }))

  return (
    <>
      <PageHeader
        homeTo="/student/my-courses"
        crumbs={[t('Mening kurslarim')]}
        title={t('Mening kurslarim')}
      />

      {/* Sotib olingan va guruh orqali ochilgan kurslar — bitta ro'yxatda. */}
      {purchased.length > 0 ? (
        <div className="admin-cardgrid">
          {purchased.map((c) => (
            <div key={c.key} className="stud-course">
              {/* Katta muqova — kartaning butun kengligi bo'ylab. */}
              <div
                className="stud-course__cover"
                style={c.cover ? undefined : { background: c.gradient }}
              >
                {c.cover ? (
                  <img src={c.cover} alt="" loading="lazy" />
                ) : (
                  <span className="stud-course__initials">
                    {c.title.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <span className="stud-course__paid">
                  {c.viaGroup ? t('Guruh orqali') : t('Sotib olingan')}
                </span>
              </div>

              <h3>{c.title}</h3>
              <div className="stud-course__meta">
                <PersonOutlineOutlined sx={{ fontSize: 16 }} />
                {c.mentorName ?? t('Mentor belgilanmagan')}
              </div>

              <div className="stud-course__stats">
                <span>
                  <MenuBookOutlined sx={{ fontSize: 16 }} />
                  {c.meta}
                </span>
                {c.rating != null && (
                  <span>
                    <Rating value={c.rating} precision={0.1} size="small" readOnly />
                    {c.rating.toFixed(1)}
                  </span>
                )}
              </div>

              {/* Dizayndagi «Ko'rildi: N%» qatori — progress brauzerda saqlanadi. */}
              <div className="stud-course__progress">
                <span>
                  {t('Ko‘rildi')}: <b>{courseProgress(c.watchId)}%</b>
                </span>
                <span className="stud-course__bar">
                  <i style={{ width: `${courseProgress(c.watchId)}%` }} />
                </span>
              </div>

              <Button
                component={Link}
                to={`/student/courses/${c.watchId}/watch`}
                variant="contained"
                fullWidth
                startIcon={<PlayCircleOutlineOutlined />}
                sx={{ borderRadius: '8px', height: 44, mt: 'auto' }}
              >
                {courseProgress(c.watchId) > 0 ? t('Davom etish') : t('Ko‘rishni boshlash')}
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <DataState loading={courses.loading} error={courses.error} onRetry={courses.reload}>
          <div className="admin-card">
            <div className="admin-empty">
              <MenuBookOutlined sx={{ fontSize: 28, color: '#98a2b3' }} />
              <p>{t('Sizda hali sotib olingan kurs yo‘q')}.</p>
              <Button
                component={Link}
                to="/courses"
                variant="contained"
                sx={{ borderRadius: '8px', height: 42 }}
              >
                {t('Kurslar bilan tanishish')}
              </Button>
            </div>
          </div>
        </DataState>
      )}
    </>
  )
}
