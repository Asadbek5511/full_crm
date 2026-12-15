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
import { apiErrorMessage, categoriesApi, coursesApi, type Category, type Course } from '../../api'
import { useApi } from '../../api/useApi'

export default function CategoriesAdminPage() {
  const [search, setSearch] = useState('')
  const [actionError, setActionError] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const confirm = useConfirm()
  const result = useResultDialog()

  const categories = useApi<Category[]>(useCallback(() => categoriesApi.list(), []))
  const courses = useApi<Course[]>(
    useCallback(() => coursesApi.list().catch(() => [] as Course[]), []),
  )

  const courseCount = (categoryId: number) =>
    (courses.data ?? []).filter((c) => c.categoryId === categoryId).length

  const list = (categories.data ?? []).filter((c) =>
    c.name.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const paged = usePagedList(list)

  const openCreate = () => {
    setEditing(null)
    setName('')
    setDescription('')
    setNameError('')
    setActionError('')
    setDialogOpen(true)
  }

  const openEdit = (category: Category) => {
    setEditing(category)
    setName(category.name)
    setDescription(category.description ?? '')
    setNameError('')
    setActionError('')
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!name.trim()) {
      setNameError('To’liq kiritilmadi')
      return
    }
    setSaving(true)
    setActionError('')
    try {
      const body = { name: name.trim(), description: description.trim() || undefined }
      if (editing) await categoriesApi.update(editing.id, body)
      else await categoriesApi.create(body)
      setDialogOpen(false)
      categories.reload()
      result.show(editing ? 'Muvaffaqiyatli o’zgartirildi' : 'Muvaffaqiyatli qo’shildi')
    } catch (err) {
      setActionError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const askDelete = (category: Category) =>
    confirm.ask({
      text: `«${category.name}» kategoriyasi o‘chiriladi.`,
      run: async () => {
        setActionError('')
        try {
          await categoriesApi.remove(category.id)
          categories.reload()
        } catch (err) {
          setActionError(apiErrorMessage(err))
          throw err
        }
      },
    })

  const handleExport = () =>
    exportXls(
      'Kurs kategoriyalari',
      ['ID', 'Kategoriya', 'Tavsif', 'Kurslar', 'Holati'],
      list.map((c) => [
        c.id,
        c.name,
        c.description ?? '',
        courseCount(c.id),
        c.status === 'ACTIVE' || !c.status ? 'Faol' : 'Nofaol',
      ]),
    )

  return (
    <>
      <ListPage
        title="Kurs kategoriyalari"
        crumbs={['Kurslar', 'Kategoriyalar']}
        action={<AddButton onClick={openCreate} />}
        searchPlaceholder="Kategoriya qidirish..."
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
          loading={categories.loading}
          error={categories.error}
          empty={list.length === 0}
          emptyText={search ? 'Qidiruv bo‘yicha topilmadi' : 'Hozircha kategoriya yo‘q'}
          onRetry={categories.reload}
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Kategoriya nomi</TableCell>
                    <TableCell>Tavsif</TableCell>
                    <TableCell>Kurslar</TableCell>
                    <TableCell>Holati</TableCell>
                    <TableCell>Amallar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paged.rows.map((c, i) => (
                    <TableRow key={c.id} style={rowStagger(i)}>
                      <TableCell>{c.id}</TableCell>
                      <TableCell className="cell-strong">{c.name}</TableCell>
                      <TableCell>{c.description || '—'}</TableCell>
                      <TableCell>{courseCount(c.id)} ta</TableCell>
                      <TableCell>
                        <StatusChip
                          label={c.status === 'ACTIVE' || !c.status ? 'Faol' : 'Nofaol'}
                          tone={c.status === 'ACTIVE' || !c.status ? 'success' : 'error'}
                        />
                      </TableCell>
                      <TableCell>
                        <RowActions onEdit={() => openEdit(c)} onDelete={() => askDelete(c)} />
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
        <Field label="Kategoriya nomi" error={nameError}>
          <input
            placeholder="Kiriting"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setNameError('')
            }}
          />
        </Field>
        <Field label="Tavsif" textarea>
          <textarea
            rows={3}
            placeholder="Kiriting"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
        {actionError && <p className="admin-dialog__error">{actionError}</p>}
      </AdminDialog>

      {confirm.node}
      {result.node}
    </>
  )
}
