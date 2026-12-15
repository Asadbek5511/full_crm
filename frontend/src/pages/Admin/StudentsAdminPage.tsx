import { useCallback, useState } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import {
  ListPage,
  AddButton,
  AdminButton,
  StatusChip,
  RowActions,
  DataState,
  FilterHeader,
  FilterOptions,
  SortHeader,
  useTableSort,
  usePagedList,
  useConfirm,
  useResultDialog,
  exportXls,
  formatRole,
  rowStagger,
} from './adminUi'
import PersonFormDialog from './PersonFormDialog'
import StudentEditDialog from './StudentEditDialog'
import StudentViewDialog from './StudentViewDialog'
import { tableSx } from './tableStyles'
import { apiErrorMessage, fileUrl, studentsApi, type Student } from '../../api'
import { useApi } from '../../api/useApi'

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

const statusTone = (status?: string) =>
  status === 'ACTIVE' || !status ? 'success' : status === 'FREEZE' ? 'warning' : 'error'

const statusLabel = (status?: string) =>
  status === 'ACTIVE' || !status
    ? 'Faol'
    : status === 'FREEZE'
      ? 'Muzlatilgan'
      : status === 'COMPLETED'
        ? 'Bitirgan'
        : 'Nofaol'

const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('sv-SE').replace('T', ' ').slice(0, 19) : '—'

const STATUS_OPTIONS = [
  { value: '', label: 'Barchasi' },
  { value: 'ACTIVE', label: 'Faol' },
  { value: 'FREEZE', label: 'Muzlatilgan' },
  { value: 'COMPLETED', label: 'Bitirgan' },
  { value: 'INACTIVE', label: 'Nofaol' },
]

export default function StudentsAdminPage() {
  const [search, setSearch] = useState('')
  const [nameFilter, setNameFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [actionError, setActionError] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [viewing, setViewing] = useState<Student | null>(null)
  const [editing, setEditing] = useState<Student | null>(null)
  const confirm = useConfirm()
  const result = useResultDialog()
  const sort = useTableSort<'contact' | 'created_at'>()

  const students = useApi<Student[]>(useCallback(() => studentsApi.list(), []))

  const filtered = (students.data ?? []).filter((s) => {
    const term = search.trim().toLowerCase()
    if (term && !`${s.fullname} ${s.email} ${s.contact}`.toLowerCase().includes(term)) return false
    if (nameFilter && !s.fullname.toLowerCase().includes(nameFilter.trim().toLowerCase()))
      return false
    if (statusFilter && (s.status ?? 'ACTIVE') !== statusFilter) return false
    return true
  })

  const list = sort.apply(filtered, (s) => (sort.sort?.key === 'contact' ? s.contact : s.created_at))
  const paged = usePagedList(list)

  const clearFilters = () => {
    setNameFilter('')
    setStatusFilter('')
    paged.reset()
  }

  const askDelete = (student: Student) =>
    confirm.ask({
      text: `«${student.fullname}» ro‘yxatdan o‘chiriladi.`,
      run: async () => {
        setActionError('')
        try {
          await studentsApi.remove(student.id)
          students.reload()
        } catch (err) {
          setActionError(apiErrorMessage(err))
          throw err
        }
      },
    })

  const handleExport = () =>
    exportXls(
      'O’quvchilar',
      ['ID', 'F.I.Sh', 'Telefon raqami', 'Rol', 'Yaratilgan vaqt', 'Holat'],
      list.map((s) => [
        s.id,
        s.fullname,
        s.contact ?? '',
        formatRole(s.role),
        formatDate(s.created_at),
        statusLabel(s.status),
      ]),
    )

  return (
    <>
      <ListPage
        title="O’quvchilar"
        crumbs={['Foydalanuvchilar', 'O’quvchilar']}
        action={<AddButton onClick={() => setDialogOpen(true)} />}
        searchPlaceholder="Izlash..."
        searchButton="Izlash"
        onSearch={(v) => {
          setSearch(v)
          paged.reset()
        }}
        pager={paged}
        onExport={handleExport}
      >
        {actionError && <p className="admin-datastate admin-datastate--error">{actionError}</p>}

        <DataState
          loading={students.loading}
          error={students.error}
          empty={list.length === 0}
          emptyText={
            // Bo'sh natijada jadval sarlavhasi ko'rinmaydi — ustun filtrlarini
            // qaytarib olish uchun shu yerda tugma bo'lishi shart.
            nameFilter || statusFilter ? (
              <>
                Qidiruv bo‘yicha topilmadi
                <AdminButton variant="outline" size="sm" onClick={clearFilters}>
                  Filtrlarni tozalash
                </AdminButton>
              </>
            ) : search ? (
              'Qidiruv bo‘yicha topilmadi'
            ) : (
              'Hozircha o‘quvchi yo‘q'
            )
          }
          onRetry={students.reload}
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>
                      <FilterHeader label="F.I.Sh" active={Boolean(nameFilter)}>
                        {(close) => (
                          <div className="admin-filterform">
                            <input
                              autoFocus
                              placeholder="Ism bo‘yicha"
                              value={nameFilter}
                              onChange={(e) => {
                                setNameFilter(e.target.value)
                                paged.reset()
                              }}
                              onKeyDown={(e) => e.key === 'Enter' && close()}
                            />
                            <AdminButton
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setNameFilter('')
                                paged.reset()
                                close()
                              }}
                            >
                              Tozalash
                            </AdminButton>
                          </div>
                        )}
                      </FilterHeader>
                    </TableCell>
                    <TableCell>
                      <SortHeader
                        label="Telefon raqami"
                        column="contact"
                        sort={sort.sort}
                        onToggle={sort.toggle}
                      />
                    </TableCell>
                    <TableCell>Rol</TableCell>
                    <TableCell>
                      <SortHeader
                        label="Yaratilgan vaqt"
                        column="created_at"
                        sort={sort.sort}
                        onToggle={sort.toggle}
                      />
                    </TableCell>
                    <TableCell>
                      <FilterHeader label="Holat" active={Boolean(statusFilter)} width={200}>
                        {(close) => (
                          <FilterOptions
                            value={statusFilter}
                            options={STATUS_OPTIONS}
                            onChange={(v) => {
                              setStatusFilter(v)
                              paged.reset()
                              close()
                            }}
                          />
                        )}
                      </FilterHeader>
                    </TableCell>
                    <TableCell>Amallar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paged.rows.map((s, i) => {
                    const photo = fileUrl(s.photo)
                    return (
                      <TableRow key={s.id} style={rowStagger(i)}>
                        <TableCell>{s.id}</TableCell>
                        <TableCell>
                          <div className="cell-user">
                            <span className="cell-avatar">
                              {photo ? <img src={photo} alt="" /> : initials(s.fullname)}
                            </span>
                            <span className="cell-strong">{s.fullname}</span>
                          </div>
                        </TableCell>
                        <TableCell>{s.contact || '—'}</TableCell>
                        <TableCell>{formatRole(s.role)}</TableCell>
                        <TableCell>{formatDate(s.created_at)}</TableCell>
                        <TableCell>
                          <StatusChip label={statusLabel(s.status)} tone={statusTone(s.status)} />
                        </TableCell>
                        <TableCell>
                          <RowActions
                            onView
                            onViewClick={() => setViewing(s)}
                            onEdit={() => setEditing(s)}
                            onDelete={() => askDelete(s)}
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

      <PersonFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreate={(body) => studentsApi.create(body)}
        onCreated={() => {
          students.reload()
          result.show('Muvaffaqiyatli qo’shildi')
        }}
      />

      <StudentViewDialog student={viewing} onClose={() => setViewing(null)} />

      <StudentEditDialog
        student={editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          students.reload()
          result.show('Muvaffaqiyatli saqlandi')
        }}
      />

      {confirm.node}
      {result.node}
    </>
  )
}
