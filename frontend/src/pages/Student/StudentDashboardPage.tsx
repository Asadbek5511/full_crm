import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import Button from '@mui/material/Button'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import GroupsOutlined from '@mui/icons-material/GroupsOutlined'
import AssignmentLateOutlined from '@mui/icons-material/AssignmentLateOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import { courseGradient } from '../LandingPage/components/techData'
import { studentSelfApi, type MyGroup } from '../../api'
import { useApi } from '../../api/useApi'
import { DataState } from '../Admin/adminUi'
import { useLang } from '../../i18n/useLang'

function weekDaysLabel(days: string[] | undefined, t: (s: string) => string) {
  if (!days?.length) return t('Jadval belgilanmagan')
  return days.join(', ')
}

export default function StudentDashboardPage() {
  const { t } = useLang()
  const groups = useApi<MyGroup[]>(useCallback(() => studentSelfApi.myGroups(), []))
  const list = groups.data ?? []

  const totalHours = list.reduce((sum, g) => sum + (g.course?.duration_hours ?? 0), 0)
  const mentors = new Set(list.flatMap((g) => (g.teachers ?? []).map((m) => m.fullname)))

  const stats = [
    { value: String(list.length), label: t('Faol kurslarim'), icon: <MenuBookOutlined />, color: '#3b81f4', bg: '#eef4ff' },
    { value: String(totalHours), label: t('Dars soatlari'), icon: <ScheduleOutlined />, color: '#26bf56', bg: '#e7f9ee' },
    { value: String(mentors.size), label: t('Mentorlarim'), icon: <GroupsOutlined />, color: '#fd8508', bg: '#fff2e3' },
    { value: String(list.length), label: t('Guruhlarim'), icon: <SchoolOutlined />, color: '#7c3aed', bg: '#f3edff' },
  ]

  return (
    <>
      <div className="admin-breadcrumb">
        <span>{t('Asosiy')}</span>
        <span className="sep">/</span>
        <span className="current">{t('Boshqaruv paneli')}</span>
      </div>

      <DataState loading={groups.loading} error={groups.error} onRetry={groups.reload}>
        <div className="admin-stats" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          {stats.map((s) => (
            <div key={s.label} className="admin-stat">
              <span className="admin-stat__icon" style={{ background: s.bg, color: s.color }}>
                {s.icon}
              </span>
              <span className="admin-stat__meta">
                <span className="admin-stat__value">{s.value}</span>
                <span className="admin-stat__label">{s.label}</span>
              </span>
            </div>
          ))}
        </div>

        <div className="admin-grid-2">
          <div className="admin-panel-block">
            <div className="admin-panel-block__head">
              <h3>{t('O’qishni davom ettirish')}</h3>
              <Link to="/student/my-courses">{t('Barchasi')}</Link>
            </div>

            {list.length === 0 ? (
              <div className="admin-empty">
                <AssignmentLateOutlined sx={{ fontSize: 28, color: '#98a2b3' }} />
                <p>{t('Siz hali biror guruhga biriktirilmagansiz')}.</p>
                <Button
                  component={Link}
                  to="/courses"
                  variant="contained"
                  sx={{ borderRadius: '8px', height: 42 }}
                >
                  {t('Kurslar bilan tanishish')}
                </Button>
              </div>
            ) : (
              list.map((g) => (
                <div key={g.id} className="admin-listrow" style={{ alignItems: 'flex-start' }}>
                  <span
                    className="cell-thumb"
                    style={{ width: 46, height: 46, background: courseGradient(g.id) }}
                  >
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: 13 }}>
                      {(g.course?.name ?? g.name).slice(0, 2).toUpperCase()}
                    </span>
                  </span>
                  <div className="admin-listrow__main">
                    <strong>{g.course?.name ?? t('Kurs belgilanmagan')}</strong>
                    <span>
                      {g.name}
                      {g.teachers?.length ? ` · ${g.teachers.map((m) => m.fullname).join(', ')}` : ''}
                    </span>
                  </div>
                  <span className="admin-listrow__meta">{g.course?.duration_hours ?? 0} {t('soat')}</span>
                </div>
              ))
            )}
          </div>

          <div className="admin-panel-block">
            <div className="admin-panel-block__head">
              <h3>{t('Dars jadvali')}</h3>
              <Link to="/student/homework">{t('Vazifalar')}</Link>
            </div>

            {list.length === 0 ? (
              <div className="admin-empty">
                <ScheduleOutlined sx={{ fontSize: 28, color: '#98a2b3' }} />
                <p>{t('Guruhga biriktirilgandan so’ng dars jadvalingiz shu yerda chiqadi')}.</p>
              </div>
            ) : (
              list.map((g) => (
                <div key={g.id} className="admin-listrow">
                  <span
                    className="admin-listrow__icon"
                    style={{ background: '#eef4ff', color: '#3b81f4' }}
                  >
                    <ScheduleOutlined />
                  </span>
                  <div className="admin-listrow__main">
                    <strong>{g.name}</strong>
                    <span>{weekDaysLabel(g.week_days, t)}</span>
                  </div>
                  <span className="admin-listrow__meta">{g.start_time ?? '—'}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </DataState>
    </>
  )
}
