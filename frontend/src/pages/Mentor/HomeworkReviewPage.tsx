import { useCallback, useMemo, useState } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import { PageHeader, TableToolbar, StatusChip, DataState } from '../Admin/adminUi'
import { tableSx } from '../Admin/tableStyles'
import MentorDialog from './MentorDialog'
import { mentorApi, type HomeworkReviewItem } from '../../api'
import { useAction, useApi } from '../../api/useApi'

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' })

const statusLabels: Record<string, { label: string; tone: 'success' | 'warning' | 'error' }> = {
  RENDING: { label: 'Tekshirilmagan', tone: 'warning' },
  ACCEPTED: { label: 'Baholangan', tone: 'success' },
  REJECTED: { label: 'Qaytarilgan', tone: 'error' },
}

export default function HomeworkReviewPage() {
  const responses = useApi<HomeworkReviewItem[]>(
    useCallback(() => mentorApi.homeworkResponses(), []),
  )

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'RENDING' | 'ACCEPTED' | 'REJECTED'>(
    'all',
  )

  // Baholash oynasi.
  const [active, setActive] = useState<HomeworkReviewItem | null>(null)
  const [grade, setGrade] = useState('9')
  const [comment, setComment] = useState('')
  const [decision, setDecision] = useState<'ACCEPTED' | 'REJECTED'>('ACCEPTED')
  const gradeAction = useAction(
    (id: number, body: { grade: number; description: string; status: 'ACCEPTED' | 'REJECTED' }) =>
      mentorApi.gradeHomework(id, body),
  )

  const rows = useMemo(() => {
    const all = responses.data ?? []
    const query = search.trim().toLowerCase()
    return all.filter(
      (r) =>
        (statusFilter === 'all' || r.status === statusFilter) &&
        (!query ||
          r.student.fullname.toLowerCase().includes(query) ||
          r.homework.lesson.topic.toLowerCase().includes(query)),
    )
  }, [responses.data, search, statusFilter])

  const openReview = (item: HomeworkReviewItem) => {
    setActive(item)
    setGrade(String(item.result?.grade ?? 9))
    setComment(item.result?.description ?? '')
    setDecision(item.status === 'REJECTED' ? 'REJECTED' : 'ACCEPTED')
  }

  const submit = async () => {
    if (!active) return
    const value = Number(grade)
    if (Number.isNaN(value) || value < 0 || value > 10 || !comment.trim()) return

    const done = await gradeAction.run(active.id, {
      grade: value,
      description: comment.trim(),
      status: decision,
    })
    if (!done) return

    setActive(null)
    responses.reload()
  }

  return (
    <>
      <PageHeader homeTo="/mentor/dashboard" crumbs={['Uy vazifalari']} title="Uy vazifalari" />

      <div className="admin-card">
        <TableToolbar
          placeholder="Vazifa yoki o’quvchi qidirish..."
          onSearch={setSearch}
          right={
            <TextField
              select
              size="small"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              sx={{ minWidth: 180, '& .MuiOutlinedInput-root': { borderRadius: '8px', height: 42 } }}
            >
              <MenuItem value="all">Barcha holatlar</MenuItem>
              <MenuItem value="RENDING">Tekshirilmagan</MenuItem>
              <MenuItem value="ACCEPTED">Baholangan</MenuItem>
              <MenuItem value="REJECTED">Qaytarilgan</MenuItem>
            </TextField>
          }
        />

        <DataState
          loading={responses.loading}
          error={responses.error}
          onRetry={responses.reload}
          empty={rows.length === 0}
          emptyText="Topshirilgan vazifa yo’q"
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>O’quvchi</TableCell>
                    <TableCell>Guruh</TableCell>
                    <TableCell>Vazifa</TableCell>
                    <TableCell>Topshirilgan</TableCell>
                    <TableCell>Baho</TableCell>
                    <TableCell>Holat</TableCell>
                    <TableCell align="right">Amallar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((h) => {
                    const status = statusLabels[h.status] ?? statusLabels.RENDING
                    return (
                      <TableRow key={h.id}>
                        <TableCell>
                          <div className="cell-user">
                            <span className="cell-avatar">{initials(h.student.fullname)}</span>
                            <div>
                              <div className="cell-strong">{h.student.fullname}</div>
                              <div className="cell-muted">{h.student.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{h.homework.lesson.group.name}</TableCell>
                        <TableCell>{h.homework.lesson.topic}</TableCell>
                        <TableCell>{shortDate(h.created_at)}</TableCell>
                        <TableCell>{h.result ? `${h.result.grade}/10` : '—'}</TableCell>
                        <TableCell>
                          <StatusChip label={status.label} tone={status.tone} />
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => openReview(h)}
                            sx={{ borderRadius: '8px', px: '14px' }}
                          >
                            Tekshirish
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </div>
        </DataState>
      </div>

      <MentorDialog
        open={active != null}
        title="Vazifani tekshirish"
        onClose={() => setActive(null)}
        onSubmit={submit}
        submitLabel="Baholash"
        loading={gradeAction.loading}
        error={gradeAction.error}
        submitDisabled={!comment.trim() || grade === ''}
      >
        {active && (
          <div className="cell-muted" style={{ lineHeight: 1.7 }}>
            <div>
              <b className="cell-strong">{active.student.fullname}</b> ·{' '}
              {active.homework.lesson.group.name}
            </div>
            <div>{active.homework.lesson.topic}</div>
            <div style={{ marginTop: 6 }}>“{active.description}”</div>
          </div>
        )}

        <TextField
          label="Baho (0–10)"
          size="small"
          type="number"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          slotProps={{ htmlInput: { min: 0, max: 10 } }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
        />

        <TextField
          select
          label="Natija"
          size="small"
          value={decision}
          onChange={(e) => setDecision(e.target.value as 'ACCEPTED' | 'REJECTED')}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
        >
          <MenuItem value="ACCEPTED">Qabul qilindi</MenuItem>
          <MenuItem value="REJECTED">Qaytarildi</MenuItem>
        </TextField>

        <TextField
          label="Izoh"
          size="small"
          multiline
          minRows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="O’quvchiga izoh yozing..."
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
        />
      </MentorDialog>
    </>
  )
}
