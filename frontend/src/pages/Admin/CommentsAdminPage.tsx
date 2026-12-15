import { useState } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Rating from '@mui/material/Rating'
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined'
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined'
import {
  ListPage,
  StatusChip,
  DataState,
  usePagedList,
  useConfirm,
  exportXls,
  rowStagger,
} from './adminUi'
import { tableSx } from './tableStyles'

type Comment = {
  id: number
  name: string
  email: string
  course: string
  text: string
  rating: number
  date: string
  status: { label: string; tone: 'success' | 'warning' | 'error' }
}

const seed: Comment[] = [
  { id: 1, name: 'Ali Karimov', email: 'ali.karimov@mail.uz', course: 'React.js', text: 'Mentor juda tushunarli tushuntiradi, amaliyotlar zo‘r!', rating: 5, date: '18.03.2024', status: { label: 'Tasdiqlangan', tone: 'success' } },
  { id: 2, name: 'Dilnoza Rasulova', email: 'dilnoza.r@mail.uz', course: 'PHP, Laravel', text: 'Kurs sifatli, lekin ba‘zi darslar tezroq o‘tildi.', rating: 4, date: '17.03.2024', status: { label: 'Kutilmoqda', tone: 'warning' } },
  { id: 3, name: 'Sardor Toshmatov', email: 'sardor.t@mail.uz', course: 'Go', text: 'Amaliy loyihalar ko‘p bo‘lgani juda foydali bo‘ldi.', rating: 5, date: '16.03.2024', status: { label: 'Tasdiqlangan', tone: 'success' } },
  { id: 4, name: 'Malika Yusupova', email: 'malika.y@mail.uz', course: 'C++', text: 'Yaxshi, ammo qo‘shimcha materiallar kamroq edi.', rating: 3, date: '15.03.2024', status: { label: 'Kutilmoqda', tone: 'warning' } },
  { id: 5, name: 'Jasur Bekmurodov', email: 'jasur.b@mail.uz', course: 'React.js', text: 'Spam / reklama xarakteridagi izoh.', rating: 1, date: '14.03.2024', status: { label: 'Rad etilgan', tone: 'error' } },
]

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

export default function CommentsAdminPage() {
  const [comments, setComments] = useState(seed)
  const [search, setSearch] = useState('')
  const confirm = useConfirm()

  const list = comments.filter((c) =>
    `${c.name} ${c.course} ${c.text}`.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const paged = usePagedList(list)

  const approve = (id: number) =>
    setComments((rows) =>
      rows.map((c) =>
        c.id === id ? { ...c, status: { label: 'Tasdiqlangan', tone: 'success' as const } } : c,
      ),
    )

  const askDelete = (c: Comment) =>
    confirm.ask({
      text: `«${c.name}» qoldirgan izoh o‘chiriladi.`,
      run: () => setComments((rows) => rows.filter((r) => r.id !== c.id)),
    })

  const handleExport = () =>
    exportXls(
      'Izohlar',
      ['ID', 'Izoh egasi', 'Kurs', 'Izoh', 'Reyting', 'Sana', 'Holati'],
      list.map((c) => [c.id, c.name, c.course, c.text, c.rating, c.date, c.status.label]),
    )

  return (
    <>
      <ListPage
        title="Izohlar"
        crumbs={['Foydalanuvchilar', 'Izohlar']}
        searchPlaceholder="Izoh qidirish..."
        onSearch={(v) => {
          setSearch(v)
          paged.reset()
        }}
        pager={paged}
        onExport={handleExport}
      >
        <DataState
          loading={false}
          error={null}
          empty={list.length === 0}
          emptyText={search ? 'Qidiruv bo‘yicha topilmadi' : 'Hozircha izoh yo‘q'}
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Izoh egasi</TableCell>
                    <TableCell>Kurs</TableCell>
                    <TableCell>Izoh</TableCell>
                    <TableCell>Reyting</TableCell>
                    <TableCell>Sana</TableCell>
                    <TableCell>Holati</TableCell>
                    <TableCell>Amallar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paged.rows.map((c, i) => (
                    <TableRow key={c.id} style={rowStagger(i)}>
                      <TableCell>{c.id}</TableCell>
                      <TableCell>
                        <div className="cell-user">
                          <span className="cell-avatar">{initials(c.name)}</span>
                          <div>
                            <div className="cell-strong">{c.name}</div>
                            <div className="cell-muted">{c.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{c.course}</TableCell>
                      <TableCell>
                        <span
                          className="cell-muted"
                          style={{
                            display: 'block',
                            maxWidth: 280,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                          title={c.text}
                        >
                          {c.text}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Rating
                          value={c.rating}
                          readOnly
                          size="small"
                          sx={{ color: '#FCB823', fontSize: 16 }}
                        />
                      </TableCell>
                      <TableCell>{c.date}</TableCell>
                      <TableCell>
                        <StatusChip label={c.status.label} tone={c.status.tone} />
                      </TableCell>
                      <TableCell>
                        <div className="admin-rowactions">
                          <button
                            type="button"
                            className="admin-actionbtn admin-actionbtn--approve"
                            aria-label="Tasdiqlash"
                            title="Tasdiqlash"
                            onClick={() => approve(c.id)}
                          >
                            <CheckCircleOutlined />
                          </button>
                          <button
                            type="button"
                            className="admin-actionbtn admin-actionbtn--delete"
                            aria-label="O‘chirish"
                            title="O‘chirish"
                            onClick={() => askDelete(c)}
                          >
                            <DeleteOutlineOutlined />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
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
