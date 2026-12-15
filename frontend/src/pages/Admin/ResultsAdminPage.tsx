import { useCallback, useState } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import LinearProgress from '@mui/material/LinearProgress'
import { PageHeader, SearchBox, StatusChip, DataState, rowStagger } from './adminUi'
import { tableSx } from './tableStyles'
import { examsApi, resultsApi, type Result, type TestResult } from '../../api'
import { useApi } from '../../api/useApi'

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

const barColor = (s: number) => (s >= 80 ? '#26bf56' : s >= 60 ? '#fcb823' : '#d92d20')

/** Uy vazifasi natijalari — `/results`. */
function HomeworkResults({ search }: { search: string }) {
  const results = useApi<Result[]>(useCallback(() => resultsApi.list(), []))

  const list = (results.data ?? []).filter((r) =>
    (r.homeworkResponseStudent?.student?.fullname ?? '')
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  )

  return (
    <DataState
      loading={results.loading}
      error={results.error}
      empty={list.length === 0}
      emptyText="Hozircha baholangan uy vazifasi yo‘q"
      onRetry={results.reload}
    >
      <div className="admin-tablewrap">
        <TableContainer>
          <Table sx={tableSx}>
            <TableHead>
              <TableRow>
                <TableCell>O’quvchi</TableCell>
                <TableCell>Dars</TableCell>
                <TableCell>Guruh</TableCell>
                <TableCell width={200}>Baho</TableCell>
                <TableCell>Holati</TableCell>
                <TableCell>Sana</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {list.map((r, i) => {
                const student = r.homeworkResponseStudent?.student
                const lesson = r.homeworkResponseStudent?.homework?.lesson
                const percent = Math.min(100, r.grade * 10)
                return (
                  <TableRow key={r.id} style={rowStagger(i)}>
                    <TableCell>
                      <div className="cell-user">
                        <span className="cell-avatar">{initials(student?.fullname ?? '—')}</span>
                        <div>
                          <div className="cell-strong">{student?.fullname ?? '—'}</div>
                          <div className="cell-muted">{student?.email ?? ''}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{lesson?.topic ?? '—'}</TableCell>
                    <TableCell>{lesson?.group?.name ?? '—'}</TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <LinearProgress
                          variant="determinate"
                          value={percent}
                          sx={{
                            flex: 1,
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: '#eef0f2',
                            '& .MuiLinearProgress-bar': { backgroundColor: barColor(percent) },
                          }}
                        />
                        <span className="cell-strong">{r.grade}/10</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusChip
                        label={r.homeworkStatus === 'ACCEPTED' ? 'Qabul qilindi' : 'Rad etildi'}
                        tone={r.homeworkStatus === 'ACCEPTED' ? 'success' : 'error'}
                      />
                    </TableCell>
                    <TableCell>
                      {r.created_at ? new Date(r.created_at).toLocaleDateString('ru-RU') : '—'}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </div>
    </DataState>
  )
}

/** Bo'lim imtihonlari natijasi — `/exams/results`. */
function ExamResults({ search }: { search: string }) {
  const results = useApi<TestResult[]>(useCallback(() => examsApi.results(), []))

  const list = (results.data ?? []).filter((r) =>
    (r.student?.fullname ?? '').toLowerCase().includes(search.trim().toLowerCase()),
  )

  return (
    <DataState
      loading={results.loading}
      error={results.error}
      empty={list.length === 0}
      emptyText="Hozircha imtihon topshirilmagan"
      onRetry={results.reload}
    >
      <div className="admin-tablewrap">
        <TableContainer>
          <Table sx={tableSx}>
            <TableHead>
              <TableRow>
                <TableCell>O’quvchi</TableCell>
                <TableCell>Kurs</TableCell>
                <TableCell>Bo’lim</TableCell>
                <TableCell width={200}>Natija</TableCell>
                <TableCell>Holati</TableCell>
                <TableCell>Sana</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {list.map((r, i) => {
                const total = r.correct_count + r.incorrect_count
                const percent = total ? Math.round((r.correct_count / total) * 100) : 0
                return (
                  <TableRow key={r.id} style={rowStagger(i)}>
                    <TableCell>
                      <div className="cell-user">
                        <span className="cell-avatar">{initials(r.student?.fullname ?? '—')}</span>
                        <div>
                          <div className="cell-strong">{r.student?.fullname ?? '—'}</div>
                          <div className="cell-muted">{r.student?.email ?? ''}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{r.section?.course?.name ?? '—'}</TableCell>
                    <TableCell>{r.section?.name ?? '—'}</TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <LinearProgress
                          variant="determinate"
                          value={percent}
                          sx={{
                            flex: 1,
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: '#eef0f2',
                            '& .MuiLinearProgress-bar': { backgroundColor: barColor(percent) },
                          }}
                        />
                        <span className="cell-strong">{percent}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusChip
                        label={r.passed ? 'O’tdi' : 'O’tmadi'}
                        tone={r.passed ? 'success' : 'error'}
                      />
                    </TableCell>
                    <TableCell>
                      {r.created_at ? new Date(r.created_at).toLocaleDateString('ru-RU') : '—'}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </div>
    </DataState>
  )
}

export default function ResultsAdminPage() {
  const [tab, setTab] = useState(0)
  const [search, setSearch] = useState('')

  const tabs = ['Uy vazifalari', 'Imtihonlar']

  return (
    <>
      <PageHeader crumbs={['Natijalar']} title="Natijalar" homeLabel="" />

      <div className="admin-toolbar">
        <SearchBox placeholder="O’quvchi qidirish..." onSearch={setSearch} />
      </div>

      <div className="admin-card">
        <div className="admin-tabs" style={{ margin: '0 16px' }}>
          {tabs.map((label, i) => (
            <button
              key={label}
              type="button"
              className={`admin-tab${tab === i ? ' is-active' : ''}`}
              onClick={() => setTab(i)}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 0 ? <HomeworkResults search={search} /> : <ExamResults search={search} />}
      </div>
    </>
  )
}
