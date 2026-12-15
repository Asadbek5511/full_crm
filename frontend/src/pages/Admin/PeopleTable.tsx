import { useCallback, useState, type ReactNode } from 'react'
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
  formatRole,
  rowStagger,
} from './adminUi'
import PersonFormDialog, { type PersonPayload } from './PersonFormDialog'
import PersonEditDialog, { type PersonEditPayload } from './PersonEditDialog'
import PersonViewDialog from './PersonViewDialog'
import { tableSx } from './tableStyles'
import { apiErrorMessage, fileUrl, type User } from '../../api'
import { useApi } from '../../api/useApi'

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('sv-SE').replace('T', ' ').slice(0, 19) : '—'

type PeopleApi = {
  list: () => Promise<User[]>
  remove: (id: number | string) => Promise<unknown>
  create?: (body: PersonPayload) => Promise<unknown>
  update?: (id: number | string, body: PersonEditPayload) => Promise<unknown>
}

/**
 * Administratorlar / mentorlar / assistentlar bir xil ustunlarga ega —
 * shuning uchun jadval bitta joyda, sahifalar faqat API va sarlavhani beradi.
 */
export default function PeopleTable({
  crumbs,
  title,
  roleLabel,
  api,
  searchPlaceholder,
  viewTitle,
  viewExtra,
}: {
  crumbs: string[]
  title: string
  roleLabel: string
  api: PeopleApi
  searchPlaceholder: string
  /** Ko'rish oynasining sarlavhasi — masalan «Mentor haqida». */
  viewTitle?: string
  /** Rolga xos qo'shimcha qatorlar (`DetailRow`) ko'rish oynasi uchun. */
  viewExtra?: (person: User) => ReactNode
}) {
  const [search, setSearch] = useState('')
  const [actionError, setActionError] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [viewing, setViewing] = useState<User | null>(null)
  const [editing, setEditing] = useState<User | null>(null)
  const confirm = useConfirm()
  const result = useResultDialog()

  const people = useApi<User[]>(useCallback(() => api.list(), [api]))

  const list = (people.data ?? []).filter((p) =>
    `${p.fullname} ${p.email} ${p.contact}`.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const paged = usePagedList(list)

  const askDelete = (person: User) =>
    confirm.ask({
      text: `«${person.fullname}» ro‘yxatdan o‘chiriladi.`,
      run: async () => {
        setActionError('')
        try {
          await api.remove(person.id)
          people.reload()
        } catch (err) {
          setActionError(apiErrorMessage(err))
          throw err
        }
      },
    })

  const handleExport = () =>
    exportXls(
      title,
      ['ID', 'F.I.Sh', 'Telefon raqam', 'Yaratilgan vaqt', 'Rol', 'Holati'],
      list.map((p) => [
        p.id,
        p.fullname,
        p.contact ?? '',
        formatDate(p.created_at),
        formatRole(p.role, roleLabel),
        p.status === 'ACTIVE' || !p.status ? 'Faol' : 'Faol emas',
      ]),
    )

  return (
    <>
      <ListPage
        title={title}
        crumbs={crumbs}
        action={api.create && <AddButton onClick={() => setDialogOpen(true)} />}
        searchPlaceholder={searchPlaceholder}
        onSearch={(v) => {
          setSearch(v)
          paged.reset()
        }}
        pager={paged}
        onExport={handleExport}
      >
        {actionError && <p className="admin-datastate admin-datastate--error">{actionError}</p>}

        <DataState
          loading={people.loading}
          error={people.error}
          empty={list.length === 0}
          emptyText={search ? 'Qidiruv bo‘yicha topilmadi' : 'Ro‘yxat bo‘sh'}
          onRetry={people.reload}
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>F.I.Sh</TableCell>
                    <TableCell>Telefon raqam</TableCell>
                    <TableCell>Yaratilgan vaqt</TableCell>
                    <TableCell>Rol</TableCell>
                    <TableCell>Holati</TableCell>
                    <TableCell>Amallar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paged.rows.map((p, i) => {
                    const photo = fileUrl(p.photo)
                    return (
                      <TableRow key={p.id} style={rowStagger(i)}>
                        <TableCell>{p.id}</TableCell>
                        <TableCell>
                          <div className="cell-user">
                            <span className="cell-avatar">
                              {photo ? <img src={photo} alt="" /> : initials(p.fullname)}
                            </span>
                            <span className="cell-strong">{p.fullname}</span>
                          </div>
                        </TableCell>
                        <TableCell>{p.contact || '—'}</TableCell>
                        <TableCell>{formatDate(p.created_at)}</TableCell>
                        <TableCell>{formatRole(p.role, roleLabel)}</TableCell>
                        <TableCell>
                          <StatusChip
                            label={p.status === 'ACTIVE' || !p.status ? 'Faol' : 'Nofaol'}
                            tone={p.status === 'ACTIVE' || !p.status ? 'success' : 'error'}
                          />
                        </TableCell>
                        <TableCell>
                          <RowActions
                            onView
                            onViewClick={() => setViewing(p)}
                            onEdit={api.update ? () => setEditing(p) : undefined}
                            onDelete={() => askDelete(p)}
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

      {api.create && (
        <PersonFormDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onCreate={api.create}
          onCreated={() => {
            people.reload()
            result.show('Muvaffaqiyatli qo’shildi')
          }}
        />
      )}

      <PersonViewDialog
        person={viewing}
        title={viewTitle ?? 'Foydalanuvchi haqida'}
        roleFallback={roleLabel}
        extra={viewing && viewExtra ? viewExtra(viewing) : undefined}
        onClose={() => setViewing(null)}
      />

      {api.update && (
        <PersonEditDialog
          person={editing}
          roleFallback={roleLabel}
          onUpdate={api.update}
          onClose={() => setEditing(null)}
          onSaved={() => {
            people.reload()
            result.show('Muvaffaqiyatli saqlandi')
          }}
        />
      )}

      {confirm.node}
      {result.node}
    </>
  )
}
