import { useCallback, type CSSProperties } from 'react'
import { statsApi } from '../../api'
import { useApi } from '../../api/useApi'
import { DataState, useCountUp } from './adminUi'

function StatCard({ value, label, index }: { value: number; label: string; index: number }) {
  const shown = useCountUp(value)
  return (
    <div className="admin-statcard" style={{ '--i': index } as CSSProperties}>
      <div className="admin-statcard__value">{shown}</div>
      <div className="admin-statcard__label">{label}</div>
    </div>
  )
}

export default function AdminDashboardPage() {
  const { data, loading, error, reload } = useApi(useCallback(() => statsApi.overview(), []))

  const stats = data
    ? [
        { value: data.admins, label: 'Jami Administratorlar' },
        { value: data.mentors, label: 'Jami Mentorlar' },
        { value: data.assistants, label: 'Jami Assistentlar' },
        { value: data.students, label: 'Jami O’quvchilar' },
        { value: data.courses, label: 'Jami Kurslar' },
        { value: data.groups, label: 'Jami Guruhlar' },
        { value: data.paidPayments, label: 'To’langan to’lovlar' },
      ]
    : []

  return (
    <>
      <h1 className="admin-page-title">Asosiy</h1>
      <div className="admin-subhead">
        <span>Boshqaruv paneli</span>
        <span className="dot" />
      </div>

      <DataState
        loading={loading}
        error={error}
        empty={stats.length === 0}
        onRetry={reload}
        skeletonRows={4}
      >
        <div className="admin-stats">
          {stats.map((s, i) => (
            <StatCard key={s.label} value={Number(s.value) || 0} label={s.label} index={i} />
          ))}
        </div>
      </DataState>
    </>
  )
}
