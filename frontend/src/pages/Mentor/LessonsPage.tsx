import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import PlayCircleOutlineOutlined from '@mui/icons-material/PlayCircleOutlineOutlined'
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import {
  ListPage,
  AddButton,
  AdminButton,
  AdminDialog,
  DataState,
  Field,
  FilterHeader,
  FilterOptions,
  RowActions,
  StatusChip,
  exportXls,
  rowStagger,
  usePagedList,
  useConfirm,
  useResultDialog,
} from '../Admin/adminUi'
import { tableSx } from '../Admin/tableStyles'
import HomeworkFormDialog from './HomeworkFormDialog'
import {
  apiErrorMessage,
  lessonsApi,
  mentorApi,
  type MentorGroup,
  type MentorLesson,
} from '../../api'
import { useApi } from '../../api/useApi'

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' })

const shortTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })

export default function LessonsPage() {
  const navigate = useNavigate()
  const confirm = useConfirm()
  const result = useResultDialog()

  const lessons = useApi<MentorLesson[]>(useCallback(() => mentorApi.lessons(), []))
  const groups = useApi<MentorGroup[]>(useCallback(() => mentorApi.groups(), []))
  const groupList = groups.data ?? []

  const [search, setSearch] = useState('')
  const [groupFilter, setGroupFilter] = useState('all')
  const [actionError, setActionError] = useState('')

  // Qo'shish / tahrirlash oynasi — bittasi ikkala holatga xizmat qiladi.
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<MentorLesson | null>(null)
  const [topic, setTopic] = useState('')
  const [groupId, setGroupId] = useState('')
  const [topicError, setTopicError] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const [homeworkFor, setHomeworkFor] = useState<MentorLesson | null>(null)

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (lessons.data ?? []).filter(
      (l) =>
        (groupFilter === 'all' || String(l.group.id) === groupFilter) &&
        (!query || `${l.topic} ${l.group.name}`.toLowerCase().includes(query)),
    )
  }, [lessons.data, search, groupFilter])

  const paged = usePagedList(rows)

  useEffect(() => {
    if (!formOpen) return
    setTopic(editing?.topic ?? '')
    setGroupId(String(editing?.group.id ?? groupList[0]?.id ?? ''))
    setTopicError('')
    setFormError('')
  }, [formOpen, editing, groupList])

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (lesson: MentorLesson) => {
    setEditing(lesson)
    setFormOpen(true)
  }

  const handleSave = async () => {
    if (!topic.trim()) {
      setTopicError('To’liq kiritilmadi')
      return
    }
    if (!editing && !groupId) {
      setFormError('Guruhni tanlang')
      return
    }

    setSaving(true)
    setFormError('')
    try {
      if (editing) await lessonsApi.update(editing.id, { topic: topic.trim() })
      else await mentorApi.createLesson(Number(groupId), topic.trim())

      setFormOpen(false)
      lessons.reload()
      result.show(editing ? 'Muvaffaqiyatli o’zgartirildi' : 'Muvaffaqiyatli qo’shildi')
    } catch (err) {
      setFormError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const askDelete = (lesson: MentorLesson) =>
    confirm.ask({
      text: `«${lesson.topic}» darsi o‘chiriladi. Davomat va uy vazifalari ham o‘chadi.`,
      run: async () => {
        setActionError('')
        try {
          await lessonsApi.remove(lesson.id)
          lessons.reload()
          result.show('Muvaffaqiyatli o’chirildi')
        } catch (err) {
          setActionError(apiErrorMessage(err))
          throw err
        }
      },
    })

  const handleExport = () =>
    exportXls(
      'Darslar',
      ['ID', 'Dars mavzusi', 'Guruh', 'Kurs', 'Sana', 'Uy vazifasi', 'Davomat'],
      rows.map((l) => [
        l.id,
        l.topic,
        l.group.name,
        l.group.course ?? '',
        `${shortDate(l.created_at)} ${shortTime(l.created_at)}`,
        l.homework_count,
        l.attendance_count ? 'Olingan' : 'Olinmagan',
      ]),
    )

  return (
    <>
      <ListPage
        title="Darslar"
        crumbs={['Darslar']}
        action={<AddButton onClick={openCreate}>Dars qo’shish</AddButton>}
        searchPlaceholder="Dars qidirish..."
        onSearch={(v) => {
          setSearch(v)
          paged.reset()
        }}
        pager={paged}
        onExport={handleExport}
      >
        {actionError && <p className="admin-datastate admin-datastate--error">{actionError}</p>}

        <DataState
          loading={lessons.loading}
          error={lessons.error}
          onRetry={lessons.reload}
          empty={rows.length === 0}
          emptyText={search ? 'Qidiruv bo‘yicha topilmadi' : 'Hali dars qo‘shilmagan'}
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>Dars mavzusi</TableCell>
                    <TableCell>
                      {/* Dizayndagidek — filtr ustun sarlavhasida turadi. */}
                      <FilterHeader label="Guruh" active={groupFilter !== 'all'}>
                        {(close) => (
                          <FilterOptions
                            value={groupFilter}
                            options={[
                              { value: 'all', label: 'Barcha guruhlar' },
                              ...groupList.map((g) => ({ value: String(g.id), label: g.name })),
                            ]}
                            onChange={(v) => {
                              setGroupFilter(v)
                              paged.reset()
                              close()
                            }}
                          />
                        )}
                      </FilterHeader>
                    </TableCell>
                    <TableCell>Kurs</TableCell>
                    <TableCell>Sana</TableCell>
                    <TableCell>Uy vazifasi</TableCell>
                    <TableCell>Davomat</TableCell>
                    <TableCell>Amallar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paged.rows.map((l, i) => (
                    <TableRow
                      key={l.id}
                      style={rowStagger(i)}
                      hover
                      sx={{ cursor: 'pointer' }}
                      onClick={(e) => {
                        // Qator ichidagi tugma/havola bosilganda dars ochilmaydi.
                        if ((e.target as HTMLElement).closest('button, a')) return
                        navigate(`/mentor/lessons/${l.id}`)
                      }}
                    >
                      <TableCell>
                        <div className="cell-user">
                          <span
                            className="cell-avatar"
                            style={{ background: '#eef4ff', color: '#3b81f4' }}
                          >
                            <PlayCircleOutlineOutlined sx={{ fontSize: 18 }} />
                          </span>
                          <Link className="admin-rowlink cell-strong" to={`/mentor/lessons/${l.id}`}>
                            {l.topic}
                          </Link>
                        </div>
                      </TableCell>
                      <TableCell>{l.group.name}</TableCell>
                      <TableCell>{l.group.course ?? '—'}</TableCell>
                      <TableCell>
                        {shortDate(l.created_at)} · {shortTime(l.created_at)}
                      </TableCell>
                      <TableCell>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <StatusChip
                            label={l.homework_count ? `${l.homework_count} ta` : 'Yo’q'}
                            tone={l.homework_count ? 'info' : 'neutral'}
                          />
                          <AdminButton
                            size="sm"
                            onClick={() => setHomeworkFor(l)}
                            startIcon={<AssignmentOutlined sx={{ fontSize: 18 }} />}
                          >
                            Vazifa berish
                          </AdminButton>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusChip
                          label={l.attendance_count ? 'Olingan' : 'Olinmagan'}
                          tone={l.attendance_count ? 'success' : 'neutral'}
                        />
                      </TableCell>
                      <TableCell>
                        <RowActions
                          onView
                          onViewClick={() => navigate(`/mentor/lessons/${l.id}`)}
                          onEdit={() => openEdit(l)}
                          onDelete={() => askDelete(l)}
                        />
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
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Tahrirlash' : 'Dars qo’shish'}
        maxWidth="xs"
        footer={
          <AdminButton onClick={handleSave} loading={saving} startIcon={<CheckOutlined />}>
            Saqlash
          </AdminButton>
        }
      >
        {/* Dars boshqa guruhga ko'chirilmaydi — tahrirlashda guruh qulflanadi. */}
        <Field label="Guruh">
          <select
            value={groupId}
            disabled={Boolean(editing)}
            onChange={(e) => setGroupId(e.target.value)}
          >
            <option value="">Tanlang</option>
            {groupList.map((g) => (
              <option key={g.id} value={String(g.id)}>
                {g.name}
                {g.course?.name ? ` · ${g.course.name}` : ''}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Dars mavzusi" error={topicError}>
          <input
            autoFocus
            placeholder="Masalan: JSX va komponentlar"
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value)
              setTopicError('')
            }}
            onKeyDown={(e) => e.key === 'Enter' && !saving && handleSave()}
          />
        </Field>

        {formError && <p className="admin-dialog__error">{formError}</p>}
      </AdminDialog>

      <HomeworkFormDialog
        lesson={homeworkFor}
        onClose={() => setHomeworkFor(null)}
        onSaved={() => {
          lessons.reload()
          result.show('Uy vazifasi berildi')
        }}
      />

      {confirm.node}
      {result.node}
    </>
  )
}
