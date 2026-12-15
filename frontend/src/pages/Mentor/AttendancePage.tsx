import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import { PageHeader, DataState } from '../Admin/adminUi'
import { tableSx } from '../Admin/tableStyles'
import {
  mentorApi,
  type AttendanceStatus,
  type MentorGroup,
  type MentorLesson,
  type MentorStudent,
} from '../../api'
import { useAction, useApi } from '../../api/useApi'

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

export default function AttendancePage() {
  // Guruh sahifasidan kelinganda `/mentor/groups/:id/attendance`.
  const { id } = useParams()

  const groups = useApi<MentorGroup[]>(useCallback(() => mentorApi.groups(), []))
  const groupList = groups.data ?? []

  const [groupId, setGroupId] = useState<number | ''>(id ? Number(id) : '')
  const [lessonId, setLessonId] = useState<number | ''>('')

  // Guruhlar kelgach birinchisini tanlaymiz (URL'da guruh bo'lmasa).
  useEffect(() => {
    if (groupId === '' && groupList.length) setGroupId(groupList[0].id)
  }, [groupId, groupList])

  const lessons = useApi<MentorLesson[]>(useCallback(() => mentorApi.lessons(), []))
  const groupLessons = useMemo(
    () => (lessons.data ?? []).filter((l) => l.group.id === groupId),
    [lessons.data, groupId],
  )

  // Guruh almashsa — o'sha guruhning eng so'nggi darsi tanlanadi.
  useEffect(() => {
    if (groupLessons.length === 0) {
      setLessonId('')
      return
    }
    if (!groupLessons.some((l) => l.id === lessonId)) setLessonId(groupLessons[0].id)
  }, [groupLessons, lessonId])

  const students = useApi<MentorStudent[]>(
    useCallback(
      () => (groupId ? mentorApi.groupStudents(groupId) : Promise.resolve([])),
      [groupId],
    ),
    [groupId],
  )

  const saved = useApi(
    useCallback(
      () =>
        groupId && lessonId
          ? mentorApi.lessonAttendance(groupId, lessonId)
          : Promise.resolve([]),
      [groupId, lessonId],
    ),
    [groupId, lessonId],
  )

  /** studentId → belgi. Saqlangan davomat bilan oldindan to'ldiriladi. */
  const [marks, setMarks] = useState<Record<number, AttendanceStatus>>({})

  useEffect(() => {
    const list = students.data ?? []
    const stored = new Map((saved.data ?? []).map((m) => [m.studentId, m.status]))
    setMarks(
      Object.fromEntries(
        list.map((s) => [s.id, stored.get(s.id) ?? ('PRESENT' as AttendanceStatus)]),
      ),
    )
  }, [students.data, saved.data])

  const save = useAction(
    (gid: number, lid: number, payload: { studentId: number; status: AttendanceStatus }[]) =>
      mentorApi.saveAttendance(gid, lid, payload),
  )
  const [savedNote, setSavedNote] = useState(false)

  const submit = async () => {
    if (!groupId || !lessonId) return
    const payload = Object.entries(marks).map(([studentId, status]) => ({
      studentId: Number(studentId),
      status,
    }))
    const done = await save.run(groupId, lessonId, payload)
    if (done) {
      setSavedNote(true)
      saved.reload()
    }
  }

  const group = groupList.find((g) => g.id === groupId)
  const roster = students.data ?? []

  return (
    <>
      <PageHeader
        homeTo="/mentor/dashboard"
        crumbs={['Davomat']}
        title="Davomat"
        action={
          <Button
            variant="contained"
            onClick={submit}
            disabled={save.loading || !lessonId || roster.length === 0}
            sx={{ borderRadius: '8px', px: '20px', height: 44 }}
          >
            {save.loading ? 'Saqlanmoqda…' : 'Saqlash'}
          </Button>
        }
      />

      <div className="admin-card">
        <div className="admin-toolbar" style={{ gap: 12, flexWrap: 'wrap' }}>
          <TextField
            select
            size="small"
            label="Guruh"
            value={groupId}
            onChange={(e) => setGroupId(Number(e.target.value))}
            sx={{ minWidth: 200, '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
          >
            {groupList.map((g) => (
              <MenuItem key={g.id} value={g.id}>
                {g.name} · {g.course?.name ?? ''}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            size="small"
            label="Dars"
            value={lessonId}
            onChange={(e) => {
              setLessonId(Number(e.target.value))
              setSavedNote(false)
            }}
            sx={{ minWidth: 240, '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
          >
            {groupLessons.map((l) => (
              <MenuItem key={l.id} value={l.id}>
                {l.topic}
              </MenuItem>
            ))}
            {groupLessons.length === 0 && (
              <MenuItem value="" disabled>
                Bu guruhda dars yo’q
              </MenuItem>
            )}
          </TextField>

          <div className="admin-toolbar__right">
            {save.error && <span style={{ fontSize: 13, color: '#d92d20' }}>{save.error}</span>}
            {!save.error && savedNote && (
              <span style={{ fontSize: 13, color: '#1a9c45' }}>Davomat saqlandi</span>
            )}
          </div>
        </div>

        {group && (
          <div style={{ padding: '0 20px 12px' }}>
            <div className="cell-muted">
              {group.name} · {group.course?.name ?? 'Kurs belgilanmagan'} ·{' '}
              {roster.length} o’quvchi
            </div>
          </div>
        )}

        <DataState
          loading={students.loading}
          error={students.error}
          onRetry={students.reload}
          empty={roster.length === 0}
          emptyText="Bu guruhda o’quvchi yo’q"
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>#</TableCell>
                    <TableCell>O’quvchi</TableCell>
                    <TableCell align="right">Davomat</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {roster.map((s, i) => (
                    <TableRow key={s.id}>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell>
                        <div className="cell-user">
                          <span className="cell-avatar">{initials(s.fullname)}</span>
                          <span className="cell-strong">{s.fullname}</span>
                        </div>
                      </TableCell>
                      <TableCell align="right">
                        <ToggleButtonGroup
                          exclusive
                          size="small"
                          value={marks[s.id] ?? 'PRESENT'}
                          onChange={(_, v: AttendanceStatus | null) => {
                            if (!v) return
                            setMarks((prev) => ({ ...prev, [s.id]: v }))
                            setSavedNote(false)
                          }}
                          sx={{
                            '& .MuiToggleButton-root': {
                              textTransform: 'none',
                              px: 1.5,
                              borderColor: '#e0e3e6',
                            },
                            '& .Mui-selected': { color: '#fff !important' },
                            '& .MuiToggleButton-root[value="PRESENT"].Mui-selected': {
                              backgroundColor: '#26bf56 !important',
                            },
                            '& .MuiToggleButton-root[value="LATE"].Mui-selected': {
                              backgroundColor: '#fcb823 !important',
                            },
                            '& .MuiToggleButton-root[value="ABSENT"].Mui-selected': {
                              backgroundColor: '#d92d20 !important',
                            },
                          }}
                        >
                          <ToggleButton value="PRESENT">Keldi</ToggleButton>
                          <ToggleButton value="LATE">Kechikdi</ToggleButton>
                          <ToggleButton value="ABSENT">Kelmadi</ToggleButton>
                        </ToggleButtonGroup>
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
