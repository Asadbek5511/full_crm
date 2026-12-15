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
  DataState,
  usePagedList,
  useConfirm,
  exportXls,
  rowStagger,
} from './adminUi'
import { tableSx } from './tableStyles'
import {
  apiErrorMessage,
  assistantsApi,
  fileUrl,
  studentsApi,
  teachersApi,
  usersApi,
  type User,
} from '../../api'
import { useApi } from '../../api/useApi'

type Row = User & { panel: string }

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

/** Barcha rollarni bitta ro'yxatda ko'rsatadi — har biri o'z jadvalidan keladi. */
export default function UsersPage() {
  const [search, setSearch] = useState('')
  const [actionError, setActionError] = useState('')
  const confirm = useConfirm()

  const all = useApi<Row[]>(
    useCallback(async () => {
      const [users, teachers, assistants, students] = await Promise.all([
        usersApi.list().catch(() => [] as User[]),
        teachersApi.list().catch(() => [] as User[]),
        assistantsApi.list().catch(() => [] as User[]),
        studentsApi.list().catch(() => [] as User[]),
      ])

      return [
        ...users.map((u) => ({ ...u, panel: 'Administrator' })),
        ...teachers.map((u) => ({ ...u, panel: 'Mentor' })),
        ...assistants.map((u) => ({ ...u, panel: 'Assistent' })),
        ...students.map((u) => ({ ...u, panel: 'O’quvchi' })),
      ]
    }, []),
  )

  const list = (all.data ?? []).filter((u) =>
    `${u.fullname} ${u.email} ${u.contact}`.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const paged = usePagedList(list)

  const apiFor = (panel: string) =>
    panel === 'Administrator'
      ? usersApi
      : panel === 'Mentor'
        ? teachersApi
        : panel === 'Assistent'
          ? assistantsApi
          : studentsApi

  const askDelete = (row: Row) =>
    confirm.ask({
      text: `«${row.fullname}» (${row.panel}) o‘chiriladi.`,
      run: async () => {
        setActionError('')
        try {
          await apiFor(row.panel).remove(row.id)
          all.reload()
        } catch (err) {
          setActionError(apiErrorMessage(err))
          throw err
        }
      },
    })

  const handleExport = () =>
    exportXls(
      'Foydalanuvchilar',
      ['ID', 'F.I.Sh', 'Telefon raqam', 'Panel', 'Holati'],
      list.map((u) => [
        u.id,
        u.fullname,
        u.contact ?? '',
        u.panel,
        u.status === 'ACTIVE' || !u.status ? 'Faol' : 'Nofaol',
      ]),
    )

  return (
    <>
      <ListPage
        title="Barcha foydalanuvchilar"
        crumbs={['Foydalanuvchilar']}
        searchPlaceholder="Foydalanuvchi qidirish..."
        onSearch={(v) => {
          setSearch(v)
          paged.reset()
        }}
        pager={paged}
        onExport={handleExport}
      >
        {actionError && <p className="admin-datastate admin-datastate--error">{actionError}</p>}

        <DataState
          loading={all.loading}
          error={all.error}
          empty={list.length === 0}
          emptyText={search ? 'Qidiruv bo‘yicha topilmadi' : 'Foydalanuvchi topilmadi'}
          onRetry={all.reload}
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>F.I.Sh</TableCell>
                    <TableCell>Telefon raqam</TableCell>
                    <TableCell>Panel</TableCell>
                    <TableCell>Holati</TableCell>
                    <TableCell>Amallar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paged.rows.map((u, i) => {
                    const photo = fileUrl(u.photo)
                    return (
                      <TableRow key={`${u.panel}-${u.id}`} style={rowStagger(i)}>
                        <TableCell>
                          <div className="cell-user">
                            <span className="cell-avatar">
                              {photo ? <img src={photo} alt="" /> : initials(u.fullname)}
                            </span>
                            <div>
                              <div className="cell-strong">{u.fullname}</div>
                              <div className="cell-muted">{u.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{u.contact || '—'}</TableCell>
                        <TableCell>{u.panel}</TableCell>
                        <TableCell>
                          <StatusChip
                            label={u.status === 'ACTIVE' || !u.status ? 'Faol' : 'Nofaol'}
                            tone={u.status === 'ACTIVE' || !u.status ? 'success' : 'error'}
                          />
                        </TableCell>
                        <TableCell>
                          <RowActions onDelete={() => askDelete(u)} />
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

      {confirm.node}
    </>
  )
}
