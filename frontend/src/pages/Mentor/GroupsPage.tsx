import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import Button from '@mui/material/Button'
import { PageHeader, DataState } from '../Admin/adminUi'
import { mentorApi, type MentorGroup } from '../../api'
import { useApi } from '../../api/useApi'

/** Backenddagi hafta kunlari — qisqa yorliqqa. */
const dayLabels: Record<string, string> = {
  MONDAY: 'Du',
  TUESDAY: 'Se',
  WEDNESDAY: 'Cho',
  THURSDAY: 'Pa',
  FRIDAY: 'Ju',
  SATURDAY: 'Sha',
  SUNDAY: 'Yak',
}

const colors = ['#3b81f4', '#7c3aed', '#26bf56', '#fd8508', '#0ea5e9', '#e11d48']

export default function GroupsPage() {
  const groups = useApi<MentorGroup[]>(useCallback(() => mentorApi.groups(), []))
  const list = groups.data ?? []

  return (
    <>
      {/* Guruhni admin ochadi — mentor faqat o'ziga biriktirilganini ko'radi. */}
      <PageHeader homeTo="/mentor/dashboard" crumbs={['Guruhlarim']} title="Guruhlarim" />

      <DataState
        loading={groups.loading}
        error={groups.error}
        onRetry={groups.reload}
        empty={list.length === 0}
        emptyText="Sizga hali guruh biriktirilmagan"
      >
        <div className="admin-cardgrid">
          {list.map((g, i) => {
            const color = colors[i % colors.length]
            return (
              <div key={g.id} className="admin-groupcard">
                <div className="admin-groupcard__top">
                  <span className="admin-groupcard__badge" style={{ background: color }}>
                    {g.name.split('-')[0]}
                  </span>
                  <span className="admin-groupcard__course">
                    {(g.week_days ?? []).map((d) => dayLabels[d] ?? d).join(' · ')}
                  </span>
                </div>

                <h3>{g.name}</h3>
                <div className="admin-groupcard__course">
                  {g.course?.name ?? 'Kurs belgilanmagan'}
                </div>

                <div className="admin-groupcard__meta">
                  <span>
                    <b>{g.students_count}</b> o’quvchi
                  </span>
                  <span>
                    <b>{g.lessons_count}</b> dars
                  </span>
                </div>

                <div className="admin-groupcard__course" style={{ marginTop: 10 }}>
                  {g.start_time ? `${g.start_time} · ` : ''}
                  {g.room ?? 'Xona belgilanmagan'}
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                  <Button
                    component={Link}
                    to={`/mentor/groups/${g.id}`}
                    variant="outlined"
                    fullWidth
                    sx={{ borderRadius: '8px', height: 42, color: '#344054', borderColor: '#e0e3e6' }}
                  >
                    Batafsil
                  </Button>
                  <Button
                    component={Link}
                    to={`/mentor/groups/${g.id}/attendance`}
                    variant="contained"
                    fullWidth
                    sx={{ borderRadius: '8px', height: 42 }}
                  >
                    Davomat
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      </DataState>
    </>
  )
}
