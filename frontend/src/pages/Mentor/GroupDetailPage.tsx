import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import { PageHeader, DataState, StatusChip } from '../Admin/adminUi'
import { tableSx } from '../Admin/tableStyles'
import {
  mentorApi,
  type MentorGroup,
  type MentorLesson,
  type MentorStudent,
} from '../../api'
import { useApi } from '../../api/useApi'

const dayLabels: Record<string, string> = {
  MONDAY: 'Du',
  TUESDAY: 'Se',
  WEDNESDAY: 'Cho',
  THURSDAY: 'Pa',
  FRIDAY: 'Ju',
  SATURDAY: 'Sha',
  SUNDAY: 'Yak',
}

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('ru-RU')

type Detail = { group: MentorGroup; students: MentorStudent[]; lessons: MentorLesson[] }

/** Mentorning bitta guruhi: jadval, o'quvchilar va shu guruhdagi darslar. */
export default function GroupDetailPage() {
  const { id } = useParams()
  const groupId = Number(id)

  const detail = useApi<Detail | null>(
    useCallback(async () => {
      const [groups, students, lessons] = await Promise.all([
        mentorApi.groups(),
        mentorApi.groupStudents(groupId).catch(() => [] as MentorStudent[]),
        mentorApi.lessons().catch(() => [] as MentorLesson[]),
      ])

      const group = groups.find((g) => g.id === groupId)
      if (!group) return null

      return { group, students, lessons: lessons.filter((l) => l.group.id === groupId) }
    }, [groupId]),
    [groupId],
  )

  const data = detail.data
  const group = data?.group

  return (
    <>
      <PageHeader
        homeTo="/mentor/dashboard"
        crumbs={['Guruhlarim', group?.name ?? 'Guruh']}
        title={group?.name ?? 'Guruh'}
      />

      <DataState
        loading={detail.loading}
        error={detail.error}
        onRetry={detail.reload}
        empty={!data}
        emptyText="Guruh topilmadi yoki sizga biriktirilmagan"
      >
        {data && group && (
          <>
            <div className="admin-card" style={{ padding: 20, marginBottom: 18 }}>
              <div className="admin-detail-grid">
                <div className="admin-detail__row">
                  <span className="admin-detail__label">Kurs</span>
                  <span className="admin-detail__value">{group.course?.name ?? '—'}</span>
                </div>
                <div className="admin-detail__row">
                  <span className="admin-detail__label">Jadval</span>
                  <span className="admin-detail__value">
                    {(group.week_days ?? []).map((d) => dayLabels[d] ?? d).join(' · ')}
                    {group.start_time ? ` · ${group.start_time}` : ''}
                  </span>
                </div>
                <div className="admin-detail__row">
                  <span className="admin-detail__label">Xona</span>
                  <span className="admin-detail__value">{group.room ?? '—'}</span>
                </div>
                <div className="admin-detail__row">
                  <span className="admin-detail__label">O’quvchilar</span>
                  <span className="admin-detail__value">{data.students.length} ta</span>
                </div>
              </div>
            </div>

            <div className="admin-card" style={{ marginBottom: 18 }}>
              <div className="admin-panel-block__head" style={{ padding: '16px 20px 0' }}>
                <h3>O’quvchilar</h3>
                <Link to={`/mentor/groups/${group.id}/attendance`}>Davomat olish</Link>
              </div>

              {data.students.length === 0 ? (
                <p className="admin-datastate">Guruhda o‘quvchi yo‘q</p>
              ) : (
                <div className="admin-tablewrap">
                  <TableContainer>
                    <Table sx={tableSx}>
                      <TableHead>
                        <TableRow>
                          <TableCell>O’quvchi</TableCell>
                          <TableCell>Telefon</TableCell>
                          <TableCell>Davomat</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {data.students.map((s) => (
                          <TableRow key={s.id}>
                            <TableCell className="cell-strong">{s.fullname}</TableCell>
                            <TableCell>{s.contact ?? '—'}</TableCell>
                            <TableCell>{s.attendance_percent ?? 0}%</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </div>
              )}
            </div>

            <div className="admin-card">
              <div className="admin-panel-block__head" style={{ padding: '16px 20px 0' }}>
                <h3>Darslar</h3>
                <Link to="/mentor/lessons">Barchasi</Link>
              </div>

              {data.lessons.length === 0 ? (
                <p className="admin-datastate">Bu guruhda hali dars yo‘q</p>
              ) : (
                <div className="admin-tablewrap">
                  <TableContainer>
                    <Table sx={tableSx}>
                      <TableHead>
                        <TableRow>
                          <TableCell>Dars</TableCell>
                          <TableCell>Sana</TableCell>
                          <TableCell>Video</TableCell>
                          <TableCell>Uy vazifasi</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {data.lessons.map((l) => (
                          <TableRow key={l.id}>
                            <TableCell>
                              <Link className="admin-rowlink cell-strong" to={`/mentor/lessons/${l.id}`}>
                                {l.topic}
                              </Link>
                            </TableCell>
                            <TableCell>{shortDate(l.created_at)}</TableCell>
                            <TableCell>{l.videos.length} ta</TableCell>
                            <TableCell>
                              <StatusChip
                                label={l.homework_count ? `${l.homework_count} ta` : 'Yo’q'}
                                tone={l.homework_count ? 'info' : 'neutral'}
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </div>
              )}
            </div>
          </>
        )}
      </DataState>
    </>
  )
}
