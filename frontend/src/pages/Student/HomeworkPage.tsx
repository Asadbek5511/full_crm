import { useCallback, useState } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Button from '@mui/material/Button'
import { Link } from 'react-router-dom'
import { PageHeader, TableToolbar, StatusChip, DataState } from '../Admin/adminUi'
import { tableSx } from '../Admin/tableStyles'
import MovieOutlined from '@mui/icons-material/MovieOutlined'
import { fileUrl, studentSelfApi, type StudentLesson } from '../../api'
import { useApi } from '../../api/useApi'

type Row = StudentLesson & { groupName: string }

const statusTone = (status: StudentLesson['homeworkStatus']) => {
  if (status === 'Qabul qilingan') return 'success' as const
  if (status === 'Kutayotgan') return 'info' as const
  if (status === 'Qaytarilgan') return 'error' as const
  return 'warning' as const
}

export default function HomeworkPage() {
  const [search, setSearch] = useState('')

  // Uy vazifasi darsga bog'liq — avval guruhlarim, keyin har birining darslari.
  const rows = useApi<Row[]>(
    useCallback(async () => {
      const groups = await studentSelfApi.myGroups()

      const perGroup = await Promise.all(
        groups.map(async (group) => {
          const lessons = await studentSelfApi.groupLessons(group.id).catch(() => [])
          return lessons.map((lesson) => ({ ...lesson, groupName: group.name }))
        }),
      )

      return perGroup.flat().filter((lesson) => lesson.homework_date !== null)
    }, []),
  )

  const list = (rows.data ?? []).filter((r) =>
    `${r.topic} ${r.groupName}`.toLowerCase().includes(search.trim().toLowerCase()),
  )

  return (
    <>
      <PageHeader homeTo="/student/dashboard" crumbs={['Uy vazifalari']} title="Uy vazifalari" />

      <div className="admin-card">
        <TableToolbar placeholder="Vazifa qidirish..." onSearch={setSearch} />

        <DataState
          loading={rows.loading}
          error={rows.error}
          empty={list.length === 0}
          emptyText={
            search ? 'Qidiruv bo‘yicha topilmadi' : 'Sizga hali uy vazifasi berilmagan'
          }
          onRetry={rows.reload}
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>Dars</TableCell>
                    <TableCell>Vazifa</TableCell>
                    <TableCell>Guruh</TableCell>
                    <TableCell>Berilgan sana</TableCell>
                    <TableCell>Holat</TableCell>
                    <TableCell align="right">Amallar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {list.map((h) => {
                    const pending =
                      h.homeworkStatus === 'Bajarilmagan' || h.homeworkStatus === 'Qaytarilgan'
                    return (
                      <TableRow key={h.id}>
                        <TableCell>
                          <span className="cell-strong">{h.topic}</span>
                        </TableCell>
                        <TableCell>
                          <div className="stud-hw__task">
                            <span>{h.homework?.description ?? '—'}</span>
                            {/* Ustoz yuklagan uyga vazifa videosi (dars videosi emas). */}
                            {h.homework?.video && (
                              <a
                                className="stud-hw__video"
                                href={fileUrl(h.homework.video)}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <MovieOutlined sx={{ fontSize: 16 }} />
                                Vazifa videosi
                              </a>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{h.groupName}</TableCell>
                        <TableCell>
                          {h.homework_date
                            ? new Date(h.homework_date).toLocaleDateString('ru-RU')
                            : '—'}
                        </TableCell>
                        <TableCell>
                          <StatusChip
                            label={h.homeworkStatus}
                            tone={statusTone(h.homeworkStatus)}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            component={Link}
                            to={`/student/homework/${h.id}`}
                            variant={pending ? 'contained' : 'outlined'}
                            size="small"
                            sx={
                              pending
                                ? { borderRadius: '8px', px: '14px' }
                                : {
                                    borderRadius: '8px',
                                    px: '14px',
                                    color: '#344054',
                                    borderColor: '#e0e3e6',
                                  }
                            }
                          >
                            {pending ? 'Topshirish' : 'Ko’rish'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </div>
        </DataState>
      </div>
    </>
  )
}
