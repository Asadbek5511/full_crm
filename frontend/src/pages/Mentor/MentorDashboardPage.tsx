import { useCallback, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import GroupsOutlined from '@mui/icons-material/GroupsOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import EventOutlined from '@mui/icons-material/EventOutlined'
import AssignmentLateOutlined from '@mui/icons-material/AssignmentLateOutlined'
import PlayCircleOutlineOutlined from '@mui/icons-material/PlayCircleOutlineOutlined'
import { DataState } from '../Admin/adminUi'
import {
  mentorApi,
  type HomeworkReviewItem,
  type MentorLesson,
  type MentorOverview,
} from '../../api'
import { useApi } from '../../api/useApi'

type Stat = {
  value: number
  label: string
  icon: ReactNode
  color: string
  bg: string
  to: string
}

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' })

export default function MentorDashboardPage() {
  const navigate = useNavigate()

  const overview = useApi<MentorOverview>(useCallback(() => mentorApi.overview(), []))
  const lessons = useApi<MentorLesson[]>(useCallback(() => mentorApi.lessons(), []))
  const reviews = useApi<HomeworkReviewItem[]>(
    useCallback(() => mentorApi.homeworkResponses(), []),
  )

  const data = overview.data
  const stats: Stat[] = [
    {
      value: data?.groups ?? 0,
      label: 'Mening guruhlarim',
      icon: <GroupsOutlined />,
      color: '#3b81f4',
      bg: '#eef4ff',
      to: '/mentor/groups',
    },
    {
      value: data?.students ?? 0,
      label: 'O’quvchilarim',
      icon: <SchoolOutlined />,
      color: '#7c3aed',
      bg: '#f3edff',
      to: '/mentor/students',
    },
    {
      value: data?.lessons ?? 0,
      label: 'Darslarim',
      icon: <EventOutlined />,
      color: '#26bf56',
      bg: '#e7f9ee',
      to: '/mentor/lessons',
    },
    {
      value: data?.pending_homeworks ?? 0,
      label: 'Tekshirilmagan vazifalar',
      icon: <AssignmentLateOutlined />,
      color: '#fd8508',
      bg: '#fff2e3',
      to: '/mentor/homework',
    },
  ]

  // Ro'yxatlarda faqat eng so'nggilari ko'rinadi — qolganini "Barchasi" ochadi.
  const recentLessons = (lessons.data ?? []).slice(0, 4)
  const pending = (reviews.data ?? []).filter((r) => r.status === 'RENDING').slice(0, 4)

  return (
    <>
      <div className="admin-breadcrumb">
        <span>Asosiy</span>
        <span className="sep">/</span>
        <span className="current">Boshqaruv paneli</span>
      </div>

      <DataState loading={overview.loading} error={overview.error} onRetry={overview.reload}>
        <div className="admin-stats" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          {stats.map((s) => (
            <button
              key={s.label}
              type="button"
              className="admin-stat admin-stat--action"
              onClick={() => navigate(s.to)}
            >
              <span className="admin-stat__icon" style={{ background: s.bg, color: s.color }}>
                {s.icon}
              </span>
              <span className="admin-stat__meta">
                <span className="admin-stat__value">{s.value}</span>
                <span className="admin-stat__label">{s.label}</span>
              </span>
            </button>
          ))}
        </div>
      </DataState>

      <div className="admin-grid-2">
        <div className="admin-panel-block">
          <div className="admin-panel-block__head">
            <h3>So’nggi darslar</h3>
            <Link to="/mentor/lessons">Barchasi</Link>
          </div>
          <DataState
            loading={lessons.loading}
            error={lessons.error}
            onRetry={lessons.reload}
            empty={recentLessons.length === 0}
            emptyText="Hali dars qo’shilmagan"
          >
            {recentLessons.map((l) => (
              <button
                key={l.id}
                type="button"
                className="admin-listrow admin-listrow--action"
                onClick={() => navigate(`/mentor/lessons/${l.id}`)}
              >
                <span
                  className="admin-listrow__icon"
                  style={{ background: '#eef4ff', color: '#3b81f4' }}
                >
                  <PlayCircleOutlineOutlined />
                </span>
                <div className="admin-listrow__main">
                  <strong>{l.topic}</strong>
                  <span>
                    {l.group.name}
                    {l.group.course ? ` · ${l.group.course}` : ''}
                  </span>
                </div>
                <span className="admin-listrow__meta">{shortDate(l.created_at)}</span>
              </button>
            ))}
          </DataState>
        </div>

        <div className="admin-panel-block">
          <div className="admin-panel-block__head">
            <h3>Tekshirilishi kutilayotgan vazifalar</h3>
            <Link to="/mentor/homework">Barchasi</Link>
          </div>
          <DataState
            loading={reviews.loading}
            error={reviews.error}
            onRetry={reviews.reload}
            empty={pending.length === 0}
            emptyText="Tekshirilmagan vazifa yo’q"
          >
            {pending.map((h) => (
              <button
                key={h.id}
                type="button"
                className="admin-listrow admin-listrow--action"
                onClick={() => navigate('/mentor/homework')}
              >
                <span className="cell-avatar" style={{ width: 40, height: 40 }}>
                  {initials(h.student.fullname)}
                </span>
                <div className="admin-listrow__main">
                  <strong>{h.student.fullname}</strong>
                  <span>{h.homework.lesson.topic}</span>
                </div>
                <span className="admin-listrow__meta">{h.homework.lesson.group.name}</span>
              </button>
            ))}
          </DataState>
        </div>
      </div>
    </>
  )
}
