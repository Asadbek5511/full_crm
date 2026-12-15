import { useCallback } from 'react'
import { useParams } from 'react-router-dom'
import Rating from '@mui/material/Rating'
import FavoriteBorderOutlined from '@mui/icons-material/FavoriteBorderOutlined'
import { DataState, PageHeader } from './adminUi'
import { coursesApi, fileUrl, teachersApi, type Course, type Teacher } from '../../api'
import { useApi } from '../../api/useApi'

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

function formatPrice(price?: string) {
  const value = Number(price)
  if (!price || Number.isNaN(value)) return '—'
  return value.toLocaleString('ru-RU').replace(/ /g, ' ')
}

/** Kategoriya chipi rangi — dizaynda har kategoriya o'z rangida. */
const CHIP_COLORS = ['#f79009', '#f04438', '#3b81f4', '#12b76a', '#7a5af8', '#f63d68']
const chipColor = (id?: number) => CHIP_COLORS[(id ?? 0) % CHIP_COLORS.length]

/** Dizayndagi «Mentor kurslari» sahifasi (Mentors.png, oxirgi ekran). */
export default function MentorCoursesPage() {
  const { id } = useParams()

  const mentor = useApi<Teacher>(useCallback(() => teachersApi.get(id!), [id]), [id])
  const courses = useApi<Course[]>(useCallback(() => coursesApi.list(), []))

  const mine = (courses.data ?? []).filter((c) => String(c.teacherId) === id)
  const photo = fileUrl(mentor.data?.photo)

  return (
    <>
      <PageHeader
        title="Mentorlar"
        homeLabel=""
        crumbs={['Foydalanuvchilar', 'Mentorlar', 'Mentor kurslari']}
      />

      <DataState
        loading={mentor.loading}
        error={mentor.error}
        onRetry={mentor.reload}
        skeletonRows={2}
      >
        <div className="admin-card mentorbar">
          <span className="mentorbar__avatar">
            {photo ? <img src={photo} alt="" /> : initials(mentor.data?.fullname ?? '')}
          </span>
          <div>
            <h2>{mentor.data?.fullname}</h2>
            {mentor.data?.profession && <p>{mentor.data.profession}</p>}
            <div className="mentorbar__rating">
              <Rating value={1} max={1} readOnly size="small" sx={{ color: '#fcb823' }} />
              <span>{mentor.data?.experience || '—'}</span>
            </div>
          </div>
        </div>
      </DataState>

      <DataState
        loading={courses.loading}
        error={courses.error}
        empty={!courses.loading && mine.length === 0}
        emptyText="Bu mentorga kurs biriktirilmagan"
        onRetry={courses.reload}
      >
        <div className="coursegrid">
          {mine.map((c) => {
            const cover = fileUrl(c.photo)
            return (
              <article key={c.id} className="coursecard">
                <div className="coursecard__cover">
                  {cover ? <img src={cover} alt="" /> : <span className="coursecard__ph" />}
                  {c.category?.name && (
                    <span
                      className="coursecard__chip"
                      style={{ background: chipColor(c.categoryId) }}
                    >
                      {c.category.name}
                    </span>
                  )}
                </div>

                <div className="coursecard__body">
                  <div className="coursecard__author">
                    <span className="coursecard__avatar">
                      {photo ? <img src={photo} alt="" /> : initials(mentor.data?.fullname ?? '')}
                    </span>
                    <span>{mentor.data?.fullname}</span>
                    <FavoriteBorderOutlined className="coursecard__fav" />
                  </div>

                  <h3>{c.name}</h3>
                  <p>{c.description}</p>

                  <div className="coursecard__rating">
                    <Rating
                      value={4.5}
                      precision={0.5}
                      readOnly
                      size="small"
                      sx={{ color: '#fcb823', fontSize: 17 }}
                    />
                    <span>(4.5)</span>
                  </div>

                  <div className="coursecard__price">
                    <span>Kurs narxi:</span>
                    <strong>
                      {formatPrice(c.price)} <em>UZS</em>
                    </strong>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </DataState>
    </>
  )
}
