import { useCallback, useState } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import PlayCircleOutlineOutlined from '@mui/icons-material/PlayCircleOutlineOutlined'
import {
  ListPage,
  StatusChip,
  DataState,
  usePagedList,
  exportXls,
  rowStagger,
} from './adminUi'
import { tableSx } from './tableStyles'
import { courseContentApi, coursesApi, type Course } from '../../api'
import { useApi } from '../../api/useApi'

type Row = {
  id: number
  title: string
  section: string
  course: string
  duration_minutes: number
  materials: number
  hasVideo: boolean
}

export default function LessonsAdminPage() {
  const [search, setSearch] = useState('')

  /**
   * Video darslar bo'limlar ichida yashaydi, shuning uchun har bir kursning
   * kontenti alohida so'raladi va bitta ro'yxatga yig'iladi.
   */
  const rows = useApi<Row[]>(
    useCallback(async () => {
      const courses: Course[] = await coursesApi.list()

      const perCourse = await Promise.all(
        courses.map(async (course) => {
          const content = await courseContentApi.get(course.id).catch(() => null)
          if (!content) return [] as Row[]

          return content.sections.flatMap((section) =>
            section.lessons.map((lesson) => ({
              id: lesson.id,
              title: lesson.title,
              section: section.name,
              course: course.name,
              duration_minutes: lesson.duration_minutes,
              materials: lesson.materials.length,
              hasVideo: Boolean(lesson.video_url),
            })),
          )
        }),
      )

      return perCourse.flat()
    }, []),
  )

  const list = (rows.data ?? []).filter((l) =>
    `${l.title} ${l.section} ${l.course}`.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const paged = usePagedList(list)

  const handleExport = () =>
    exportXls(
      'Darslar',
      ['ID', 'Dars nomi', 'Bo’lim', 'Kurs', 'Davomiyligi', 'Materiallar', 'Holati'],
      list.map((l) => [
        l.id,
        l.title,
        l.section,
        l.course,
        `${l.duration_minutes} daqiqa`,
        l.materials,
        l.hasVideo ? 'Video bor' : 'Videosiz',
      ]),
    )

  return (
    <>
      <ListPage
        title="Darslar"
        crumbs={['Kurslar', 'Darslar']}
        searchPlaceholder="Dars qidirish..."
        onSearch={(v) => {
          setSearch(v)
          paged.reset()
        }}
        pager={paged}
        onExport={handleExport}
      >
        <DataState
          loading={rows.loading}
          error={rows.error}
          empty={list.length === 0}
          emptyText={search ? 'Qidiruv bo‘yicha topilmadi' : 'Hozircha video dars qo‘shilmagan'}
          onRetry={rows.reload}
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>Dars nomi</TableCell>
                    <TableCell>Bo’lim</TableCell>
                    <TableCell>Kurs</TableCell>
                    <TableCell>Davomiyligi</TableCell>
                    <TableCell>Materiallar</TableCell>
                    <TableCell>Holati</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paged.rows.map((l, i) => (
                    <TableRow key={l.id} style={rowStagger(i)}>
                      <TableCell>
                        <div className="cell-user">
                          <span
                            className="cell-avatar"
                            style={{ background: '#eef4ff', color: '#3b81f4' }}
                          >
                            <PlayCircleOutlineOutlined sx={{ fontSize: 18 }} />
                          </span>
                          <span className="cell-strong">{l.title}</span>
                        </div>
                      </TableCell>
                      <TableCell>{l.section}</TableCell>
                      <TableCell>{l.course}</TableCell>
                      <TableCell>{l.duration_minutes} daqiqa</TableCell>
                      <TableCell>{l.materials} ta</TableCell>
                      <TableCell>
                        <StatusChip
                          label={l.hasVideo ? 'Video bor' : 'Videosiz'}
                          tone={l.hasVideo ? 'success' : 'warning'}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </div>
        </DataState>
      </ListPage>
    </>
  )
}
