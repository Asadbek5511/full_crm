import { useCallback, useState } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'
import { useNavigate } from 'react-router-dom'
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
import MentorFormDialog from './MentorFormDialog'
import MentorViewDialog from './MentorViewDialog'
import { tableSx } from './tableStyles'
import { apiErrorMessage, fileUrl, teachersApi, type Teacher } from '../../api'
import { useApi } from '../../api/useApi'

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('sv-SE').replace('T', ' ').slice(0, 19) : '—'

const STATUS_OPTIONS = [
  { value: '', label: 'Barchasi' },
  { value: 'ACTIVE', label: 'Faol' },
  { value: 'INACTIVE', label: 'Nofaol' },
]

export default function MentorsAdminPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [nameFilter, setNameFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [actionError, setActionError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Teacher | null>(null)
  const [viewing, setViewing] = useState<Teacher | null>(null)
  const confirm = useConfirm()
  const result = useResultDialog()
  const sort = useTableSort<'contact' | 'created_at' | 'role'>()

  const mentors = useApi<Teacher[]>(useCallback(() => teachersApi.list(), []))

  const filtered = (mentors.data ?? []).filter((m) => {
    const term = search.trim().toLowerCase()
    if (term && !`${m.fullname} ${m.email} ${m.contact}`.toLowerCase().includes(term)) return false
    if (nameFilter && !m.fullname.toLowerCase().includes(nameFilter.trim().toLowerCase()))
      return false
    if (statusFilter && (m.status ?? 'ACTIVE') !== statusFilter) return false
    return true
  })

  const list = sort.apply(filtered, (m) =>
    sort.sort?.key === 'contact' ? m.contact : sort.sort?.key === 'role' ? m.role : m.created_at,
  )
  const paged = usePagedList(list)

  const clearFilters = () => {
    setNameFilter('')
    setStatusFilter('')
    paged.reset()
  }

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (mentor: Teacher) => {
    setViewing(null)
    setEditing(mentor)
    setFormOpen(true)
  }

  const askDelete = (mentor: Teacher) =>
    confirm.ask({
      text: `«${mentor.fullname}» ro‘yxatdan o‘chiriladi.`,
      run: async () => {
        setActionError('')
        try {
          await teachersApi.remove(mentor.id)
          mentors.reload()
        } catch (err) {
          setActionError(apiErrorMessage(err))
          throw err
        }
      },
    })

  const handleExport = () =>
    exportXls(
      'Mentorlar',
      ['ID', 'F.I.Sh', 'Telefon raqam', 'Yaratilgan vaqt', 'Rol', 'Kasbi', 'Tajriba', 'Holat'],
      list.map((m) => [
        m.id,
        m.fullname,
        m.contact ?? '',
        formatDate(m.created_at),
        formatRole(m.role, 'TEACHER'),
        m.profession ?? '',
        m.experience ?? '',
        m.status === 'ACTIVE' || !m.status ? 'Faol' : 'Nofaol',
      ]),
    )

  return (
    <>
      <ListPage
        title="Mentorlar"
        crumbs={['Foydalanuvchilar', 'Mentorlar']}
        action={<AddButton onClick={openCreate} />}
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
          loading={mentors.loading}
          error={mentors.error}
          empty={list.length === 0}
          emptyText={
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
              'Hozircha mentor yo‘q'
            )
          }
          onRetry={mentors.reload}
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
                        label="Telefon raqam"
                        column="contact"
                        sort={sort.sort}
                        onToggle={sort.toggle}
                      />
                    </TableCell>
                    <TableCell>
                      <SortHeader
                        label="Yaratilgan vaqt"
                        column="created_at"
                        sort={sort.sort}
                        onToggle={sort.toggle}
                      />
                    </TableCell>
                    <TableCell>
                      <SortHeader
                        label="Rol"
                        column="role"
                        sort={sort.sort}
                        onToggle={sort.toggle}
                      />
                    </TableCell>
                    <TableCell>Parol</TableCell>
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
                  {paged.rows.map((m, i) => {
                    const photo = fileUrl(m.photo)
                    return (
                      <TableRow key={m.id} style={rowStagger(i)}>
                        <TableCell>{m.id}</TableCell>
                        <TableCell>
                          <div className="cell-user">
                            <span className="cell-avatar">
                              {photo ? <img src={photo} alt="" /> : initials(m.fullname)}
                            </span>
                            <span className="cell-strong">{m.fullname}</span>
                          </div>
                        </TableCell>
                        <TableCell>{m.contact || '—'}</TableCell>
                        <TableCell>{formatDate(m.created_at)}</TableCell>
                        <TableCell>{formatRole(m.role, 'TEACHER')}</TableCell>
                        <TableCell>
                          {/* Parol argon2 bilan shifrlangan — ochib ko'rsatib bo'lmaydi.
                              Ko'z tugmasi uni yangilash uchun tahrirlashni ochadi. */}
                          <div className="cell-password">
                            <span>•••••••</span>
                            <button
                              type="button"
                              className="admin-actionbtn admin-actionbtn--ghost"
                              title="Parol shifrlangan — faqat yangisini o‘rnatish mumkin"
                              aria-label="Parolni yangilash"
                              onClick={() => openEdit(m)}
                            >
                              <VisibilityOffOutlined />
                            </button>
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusChip
                            label={m.status === 'ACTIVE' || !m.status ? 'Faol' : 'Nofaol'}
                            tone={m.status === 'ACTIVE' || !m.status ? 'success' : 'error'}
                          />
                        </TableCell>
                        <TableCell>
                          <RowActions
                            onView
                            onViewClick={() => setViewing(m)}
                            onEdit={() => openEdit(m)}
                            onDelete={() => askDelete(m)}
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

      <MentorFormDialog
        open={formOpen}
        mentor={editing}
        onClose={() => setFormOpen(false)}
        onSaved={(message) => {
          mentors.reload()
          result.show(message)
        }}
      />

      <MentorViewDialog
        mentor={viewing}
        onClose={() => setViewing(null)}
        onEdit={openEdit}
        onOpenCourses={(m) => {
          setViewing(null)
          navigate(`/admin/mentors/${m.id}/courses`)
        }}
      />

      {confirm.node}
      {result.node}
    </>
  )
}
