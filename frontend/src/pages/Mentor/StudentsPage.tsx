import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import { PageHeader, TableToolbar, StatusChip, RowActions, DataState } from '../Admin/adminUi'
import { tableSx } from '../Admin/tableStyles'
import { mentorApi, type MentorGroup, type MentorStudent } from '../../api'
import { useApi } from '../../api/useApi'

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

export default function StudentsPage() {
  const navigate = useNavigate()

  const students = useApi<MentorStudent[]>(useCallback(() => mentorApi.students(), []))
  const groups = useApi<MentorGroup[]>(useCallback(() => mentorApi.groups(), []))
  const groupList = groups.data ?? []

  const [search, setSearch] = useState('')
  const [groupFilter, setGroupFilter] = useState<'all' | number>('all')

  const rows = useMemo(() => {
    const all = students.data ?? []
    const query = search.trim().toLowerCase()
    return all.filter(
      (s) =>
        (groupFilter === 'all' || s.group?.id === groupFilter) &&
        (!query ||
          s.fullname.toLowerCase().includes(query) ||
          (s.email ?? '').toLowerCase().includes(query)),
    )
  }, [students.data, search, groupFilter])

  return (
    <>
      <PageHeader homeTo="/mentor/dashboard" crumbs={['O’quvchilar']} title="O’quvchilar" />

      <div className="admin-card">
        <TableToolbar
          placeholder="O’quvchi qidirish..."
          onSearch={setSearch}
          right={
            <TextField
              select
              size="small"
              value={groupFilter}
              onChange={(e) =>
                setGroupFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              sx={{ minWidth: 170, '& .MuiOutlinedInput-root': { borderRadius: '8px', height: 42 } }}
            >
              <MenuItem value="all">Barcha guruhlar</MenuItem>
              {groupList.map((g) => (
                <MenuItem key={g.id} value={g.id}>
                  {g.name}
                </MenuItem>
              ))}
            </TextField>
          }
        />

        <DataState
          loading={students.loading}
          error={students.error}
          onRetry={students.reload}
          empty={rows.length === 0}
          emptyText="O’quvchi topilmadi"
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>F.I.O</TableCell>
                    <TableCell>Guruh</TableCell>
                    <TableCell>Telefon</TableCell>
                    <TableCell>Holat</TableCell>
                    <TableCell align="right">Amallar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((s) => (
                    <TableRow key={`${s.group?.id}-${s.id}`}>
                      <TableCell>
                        <div className="cell-user">
                          <span className="cell-avatar">{initials(s.fullname)}</span>
                          <div>
                            <div className="cell-strong">{s.fullname}</div>
                            <div className="cell-muted">{s.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{s.group?.name ?? '—'}</TableCell>
                      <TableCell>{s.contact ?? '—'}</TableCell>
                      <TableCell>
                        <StatusChip
                          label={s.status === 'ACTIVE' ? 'Faol' : (s.status ?? '—')}
                          tone={s.status === 'ACTIVE' ? 'success' : 'neutral'}
                        />
                      </TableCell>
                      <TableCell align="right">
                        {/* Mentor o'quvchini tahrirlay olmaydi — guruhiga o'tadi. */}
                        <RowActions
                          onView
                          onViewClick={() =>
                            s.group ? navigate(`/mentor/groups/${s.group.id}`) : undefined
                          }
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </div>
        </DataState>
      </div>
    </>
  )
}
