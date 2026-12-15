import { useCallback, useState } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import {
  ListPage,
  StatusChip,
  RowActions,
  AddButton,
  DataState,
  usePagedList,
  useConfirm,
  useResultDialog,
  exportXls,
  rowStagger,
} from './adminUi'
import { tableSx } from './tableStyles'
import { courseGradient } from '../LandingPage/components/techData'
import CourseFormDialog from './CourseFormDialog'
import CourseViewDialog from './CourseViewDialog'
import {
  apiErrorMessage,
  categoriesApi,
  coursesApi,
  courseLevelLabels,
  fileUrl,
  type Category,
  type Course,
} from '../../api'
import { useApi } from '../../api/useApi'

function formatPrice(price?: string) {
  const value = Number(price)
  if (!price || Number.isNaN(value)) return '—'
  return value.toLocaleString('ru-RU').replace(/ /g, ' ')
}

export default function CoursesAdminPage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Course | null>(null)
  const [viewing, setViewing] = useState<Course | null>(null)
  const [search, setSearch] = useState('')
  const [actionError, setActionError] = useState('')
  const confirm = useConfirm()
  const result = useResultDialog()

  const courses = useApi<Course[]>(useCallback(() => coursesApi.list(), []))
  const categories = useApi<Category[]>(
    useCallback(() => categoriesApi.list().catch(() => [] as Category[]), []),
  )

  const categoryName = (id?: number) =>
    (categories.data ?? []).find((c) => c.id === id)?.name ?? 'Kategoriyasiz'

  const list = (courses.data ?? []).filter((c) =>
    c.name.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const paged = usePagedList(list)

  const openCreate = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  const openEdit = (course: Course) => {
    setViewing(null)
    setEditing(course)
    setDialogOpen(true)
  }

  const askDelete = (course: Course) => {
    setViewing(null)
    return confirm.ask({
      text: `«${course.name}» kursi o‘chiriladi.`,
      run: async () => {
        setActionError('')
        try {
          await coursesApi.remove(course.id)
          courses.reload()
        } catch (err) {
          setActionError(apiErrorMessage(err))
          throw err
        }
      },
    })
  }

  const handleExport = () =>
    exportXls(
      'Kurslar',
      ['ID', 'Kurs nomi', 'Bo’limlar', 'Darajasi', 'Narxi', 'Kategoriya', 'Holati'],
      list.map((c) => [
        c.id,
        c.name,
        c._count?.sections ?? 0,
        courseLevelLabels[c.level ?? 'BEGINNER'],
        formatPrice(c.price),
        categoryName(c.categoryId),
        c.status === 'ACTIVE' || !c.status ? 'Faol' : 'Nofaol',
      ]),
    )

  return (
    <>
      <ListPage
        title="Kurslar"
        crumbs={['Kurslar']}
        action={<AddButton onClick={openCreate} />}
        searchPlaceholder="Kurs qidirish..."
        onSearch={(v) => {
          setSearch(v)
          paged.reset()
        }}
        pager={paged}
        onExport={handleExport}
      >
        {actionError && <p className="admin-datastate admin-datastate--error">{actionError}</p>}

        <DataState
          loading={courses.loading}
          error={courses.error}
          empty={list.length === 0}
          emptyText={search ? 'Qidiruv bo‘yicha kurs topilmadi' : 'Hozircha kurs qo‘shilmagan'}
          onRetry={courses.reload}
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>Banner</TableCell>
                    <TableCell>Kurs nomi</TableCell>
                    <TableCell>Bo’limlar</TableCell>
                    <TableCell>Darajasi</TableCell>
                    <TableCell>Narxi</TableCell>
                    <TableCell>Kategoriya</TableCell>
                    <TableCell>Holati</TableCell>
                    <TableCell>Amallar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paged.rows.map((c, i) => {
                    const photo = fileUrl(c.photo)
                    return (
                      <TableRow key={c.id} style={rowStagger(i)}>
                        <TableCell>
                          <span className="cell-thumb" style={{ background: courseGradient(c.id) }}>
                            {photo ? (
                              <img
                                src={photo}
                                alt=""
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                            ) : (
                              <span style={{ color: '#fff', fontWeight: 700, fontSize: 13 }}>
                                {c.name.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                          </span>
                        </TableCell>
                        <TableCell className="cell-strong">{c.name}</TableCell>
                        <TableCell>{c._count?.sections ?? 0} ta</TableCell>
                        <TableCell>{courseLevelLabels[c.level ?? 'BEGINNER']}</TableCell>
                        <TableCell>{formatPrice(c.price)}</TableCell>
                        <TableCell>{categoryName(c.categoryId)}</TableCell>
                        <TableCell>
                          <StatusChip
                            label={c.status === 'ACTIVE' || !c.status ? 'Faol' : 'Nofaol'}
                            tone={c.status === 'ACTIVE' || !c.status ? 'success' : 'error'}
                          />
                        </TableCell>
                        <TableCell>
                          <RowActions
                            onView
                            onViewClick={() => setViewing(c)}
                            onEdit={() => openEdit(c)}
                            onDelete={() => askDelete(c)}
                          />
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </div>
        </DataState>
      </ListPage>

      <CourseViewDialog
        course={viewing}
        onClose={() => setViewing(null)}
        onEdit={openEdit}
        onDelete={askDelete}
        onChanged={() => {
          courses.reload()
          setViewing(null)
          result.show('Muvaffaqiyatli o’zgartirildi')
        }}
      />

      <CourseFormDialog
        open={dialogOpen}
        course={editing}
        onClose={() => setDialogOpen(false)}
        onSaved={() => {
          courses.reload()
          result.show(editing ? 'Muvaffaqiyatli o’zgartirildi' : 'Muvaffaqiyatli qo’shildi')
        }}
      />

      {confirm.node}
      {result.node}
    </>
  )
}
