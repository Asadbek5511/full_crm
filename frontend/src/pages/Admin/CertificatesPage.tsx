import { useCallback, useState } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import { Link } from 'react-router-dom'
import {
  ListPage,
  AdminButton,
  AdminDialog,
  Field,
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
import {
  apiErrorMessage,
  certificatesApi,
  coursesApi,
  studentsApi,
  type Certificate,
  type Course,
  type Student,
} from '../../api'
import { useApi } from '../../api/useApi'

export default function CertificatesPage() {
  const [search, setSearch] = useState('')
  const [actionError, setActionError] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [studentId, setStudentId] = useState('')
  const [courseId, setCourseId] = useState('')
  const [saving, setSaving] = useState(false)
  const confirm = useConfirm()
  const result = useResultDialog()

  const certificates = useApi<Certificate[]>(useCallback(() => certificatesApi.list(), []))
  const students = useApi<Student[]>(
    useCallback(() => studentsApi.list().catch(() => [] as Student[]), []),
  )
  const courses = useApi<Course[]>(
    useCallback(() => coursesApi.list().catch(() => [] as Course[]), []),
  )

  const list = (certificates.data ?? []).filter((c) =>
    `${c.number} ${c.student?.fullname ?? ''} ${c.course?.name ?? ''}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  )
  const paged = usePagedList(list)

  const handleCreate = async () => {
    if (!studentId || !courseId) {
      setActionError('O’quvchi va kursni tanlang')
      return
    }
    setSaving(true)
    setActionError('')
    try {
      await certificatesApi.create({ studentId: Number(studentId), courseId: Number(courseId) })
      setDialogOpen(false)
      setStudentId('')
      setCourseId('')
      certificates.reload()
      result.show('Muvaffaqiyatli qo’shildi')
    } catch (err) {
      setActionError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const askDelete = (certificate: Certificate) =>
    confirm.ask({
      text: `${certificate.number} sertifikati o‘chiriladi.`,
      run: async () => {
        setActionError('')
        try {
          await certificatesApi.remove(certificate.id)
          certificates.reload()
        } catch (err) {
          setActionError(apiErrorMessage(err))
          throw err
        }
      },
    })

  const handleExport = () =>
    exportXls(
      'Sertifikatlar',
      ['Raqami', 'O’quvchi', 'Kurs', 'Berilgan sana'],
      list.map((c) => [
        c.number,
        c.student?.fullname ?? '',
        c.course?.name ?? '',
        c.issued_at ? new Date(c.issued_at).toLocaleDateString('ru-RU') : '',
      ]),
    )

  return (
    <>
      <ListPage
        title="Sertifikatlar"
        crumbs={['Sertifikatlar']}
        action={<AddButton onClick={() => setDialogOpen(true)} />}
        searchPlaceholder="Raqam yoki o’quvchi bo’yicha qidirish..."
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
          loading={certificates.loading}
          error={certificates.error}
          empty={list.length === 0}
          emptyText={search ? 'Qidiruv bo‘yicha topilmadi' : 'Hozircha sertifikat berilmagan'}
          onRetry={certificates.reload}
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>Raqami</TableCell>
                    <TableCell>O’quvchi</TableCell>
                    <TableCell>Kurs</TableCell>
                    <TableCell>Berilgan sana</TableCell>
                    <TableCell>Amallar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paged.rows.map((c, i) => (
                    <TableRow key={c.id} style={rowStagger(i)}>
                      <TableCell className="cell-strong">
                        <Link to={`/certificate/${c.number}`} style={{ color: '#3b81f4' }}>
                          {c.number}
                        </Link>
                      </TableCell>
                      <TableCell>{c.student?.fullname ?? '—'}</TableCell>
                      <TableCell>{c.course?.name ?? '—'}</TableCell>
                      <TableCell>
                        {c.issued_at ? new Date(c.issued_at).toLocaleDateString('ru-RU') : '—'}
                      </TableCell>
                      <TableCell>
                        <RowActions onDelete={() => askDelete(c)} />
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
        title="Qo’shish"
        subtitle="Raqam avtomatik generatsiya qilinadi"
        maxWidth="xs"
        footer={
          <AdminButton onClick={handleCreate} loading={saving} startIcon={<CheckOutlined />}>
            Saqlash
          </AdminButton>
        }
      >
        <Field label="O’quvchi">
          <select value={studentId} onChange={(e) => setStudentId(e.target.value)}>
            <option value="">Tanlang</option>
            {(students.data ?? []).map((s) => (
              <option key={s.id} value={String(s.id)}>
                {s.fullname}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Kurs">
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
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
