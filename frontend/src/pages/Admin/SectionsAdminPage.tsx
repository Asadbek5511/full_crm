import { useCallback, useState } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import {
  ListPage,
  AdminButton,
  AdminDialog,
  Field,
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
import { apiErrorMessage, coursesApi, sectionsApi, type Course, type Section } from '../../api'
import { useApi } from '../../api/useApi'

export default function SectionsAdminPage() {
  const [search, setSearch] = useState('')
  const [actionError, setActionError] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Section | null>(null)
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState('')
  const [courseId, setCourseId] = useState<string>('')
  const [saving, setSaving] = useState(false)
  const confirm = useConfirm()
  const result = useResultDialog()

  const sections = useApi<Section[]>(useCallback(() => sectionsApi.list(), []))
  const courses = useApi<Course[]>(
    useCallback(() => coursesApi.list().catch(() => [] as Course[]), []),
  )

  const courseName = (id: number) => (courses.data ?? []).find((c) => c.id === id)?.name ?? `#${id}`

  const list = (sections.data ?? []).filter((s) =>
    `${s.name} ${courseName(s.courseId)}`.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const paged = usePagedList(list)

  const openCreate = () => {
    setEditing(null)
    setName('')
    setCourseId('')
    setNameError('')
    setActionError('')
    setDialogOpen(true)
  }

  const openEdit = (section: Section) => {
    setEditing(section)
    setName(section.name)
    setCourseId(String(section.courseId))
    setNameError('')
    setActionError('')
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!name.trim() || !courseId) {
      setNameError(!name.trim() ? 'To’liq kiritilmadi' : '')
      if (!courseId) setActionError('Kursni tanlang')
      return
    }
    setSaving(true)
    setActionError('')
    try {
      const body = { name: name.trim(), courseId: Number(courseId) }
      if (editing) await sectionsApi.update(editing.id, body)
      else await sectionsApi.create(body)
      setDialogOpen(false)
      sections.reload()
      result.show(editing ? 'Muvaffaqiyatli o’zgartirildi' : 'Muvaffaqiyatli qo’shildi')
    } catch (err) {
      setActionError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const askDelete = (section: Section) =>
    confirm.ask({
      text: `«${section.name}» bo‘limi o‘chiriladi.`,
      run: async () => {
        setActionError('')
        try {
          await sectionsApi.remove(section.id)
          sections.reload()
        } catch (err) {
          setActionError(apiErrorMessage(err))
          throw err
        }
      },
    })

  const handleExport = () =>
    exportXls(
      'Bo’limlar',
      ['ID', 'Tartib', 'Bo’lim nomi', 'Kurs', 'Holati'],
      list.map((s) => [
        s.id,
        (s.position ?? 0) + 1,
        s.name,
        courseName(s.courseId),
        s.status === 'ACTIVE' || !s.status ? 'Faol' : 'Nofaol',
      ]),
    )

  return (
    <>
      <ListPage
        title="Bo’limlar"
        crumbs={['Kurslar', 'Bo’limlar']}
        action={<AddButton onClick={openCreate} />}
        searchPlaceholder="Bo’lim qidirish..."
        onSearch={(v) => {
          setSearch(v)
          paged.reset()
        }}
        pager={paged}
        onExport={handleExport}
      >
        {actionError && !dialogOpen && (
          <p className="admin-datastate admin-datastate--error">{actionError}</p>
        )}

        <DataState
          loading={sections.loading}
          error={sections.error}
          empty={list.length === 0}
          emptyText={search ? 'Qidiruv bo‘yicha topilmadi' : 'Hozircha bo‘lim qo‘shilmagan'}
          onRetry={sections.reload}
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell width={80}>Tartib</TableCell>
                    <TableCell>Bo’lim nomi</TableCell>
                    <TableCell>Kurs</TableCell>
                    <TableCell>Holati</TableCell>
                    <TableCell>Amallar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paged.rows.map((s, i) => (
                    <TableRow key={s.id} style={rowStagger(i)}>
                      <TableCell>{(s.position ?? 0) + 1}</TableCell>
                      <TableCell className="cell-strong">{s.name}</TableCell>
                      <TableCell>{courseName(s.courseId)}</TableCell>
                      <TableCell>
                        <StatusChip
                          label={s.status === 'ACTIVE' || !s.status ? 'Faol' : 'Nofaol'}
                          tone={s.status === 'ACTIVE' || !s.status ? 'success' : 'error'}
                        />
                      </TableCell>
                      <TableCell>
                        <RowActions onEdit={() => openEdit(s)} onDelete={() => askDelete(s)} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </div>
        </DataState>
      </ListPage>

      <AdminDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editing ? 'Tahrirlash' : 'Qo’shish'}
        maxWidth="xs"
        footer={
          <AdminButton onClick={handleSave} loading={saving} startIcon={<CheckOutlined />}>
            Saqlash
          </AdminButton>
        }
      >
        <Field label="Bo’lim nomi" error={nameError}>
          <input
            placeholder="Kiriting"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setNameError('')
            }}
          />
        </Field>
        <Field label="Kurs">
          <select
            value={courseId}
            onChange={(e) => {
              setCourseId(e.target.value)
              setActionError('')
            }}
          >
            <option value="">Tanlang</option>
            {(courses.data ?? []).map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        {actionError && <p className="admin-dialog__error">{actionError}</p>}
      </AdminDialog>

      {confirm.node}
      {result.node}
    </>
  )
}
