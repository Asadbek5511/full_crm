import { useCallback, useEffect, useState } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import GroupAddOutlined from '@mui/icons-material/GroupAddOutlined'
import {
  ListPage,
  AddButton,
  AdminButton,
  AdminDialog,
  DataState,
  RowActions,
  usePagedList,
  useConfirm,
  useResultDialog,
  exportXls,
  rowStagger,
} from './adminUi'
import GroupFormDialog, { weekDays } from './GroupFormDialog'
import { tableSx } from './tableStyles'
import {
  apiErrorMessage,
  assistantsApi,
  groupsApi,
  studentsApi,
  teachersApi,
  type Assistant,
  type Group,
  type GroupMember,
  type Student,
  type Teacher,
} from '../../api'
import { useApi } from '../../api/useApi'

/** Backenddagi hafta kunlari — qisqa yorliqqa. */
const dayLabels: Record<string, string> = Object.fromEntries(
  weekDays.map((d) => [d.value, d.short]),
)

const names = (people?: GroupMember[]) =>
  people?.length ? people.map((p) => p.fullname).join(', ') : '—'

const schedule = (group: Group) =>
  [(group.week_days ?? []).map((d) => dayLabels[d] ?? d).join(' · '), group.start_time]
    .filter(Boolean)
    .join(' · ') || '—'

/** Belgilash ro'yxati — dialogda mentor va assistentlar shu ko'rinishda tanlanadi. */
function PickList({
  label,
  options,
  selected,
  onToggle,
  emptyText,
}: {
  label: string
  options: { id: number; fullname: string }[]
  selected: number[]
  onToggle: (id: number) => void
  emptyText: string
}) {
  return (
    <div className="admin-field">
      <label>
        {label}
        {selected.length > 0 && (
          <span className="admin-picklist__count">{selected.length} ta tanlandi</span>
        )}
      </label>
      <div className="admin-picklist">
        {options.length === 0 ? (
          <p className="admin-picklist__empty">{emptyText}</p>
        ) : (
          options.map((option) => (
            <label key={option.id} className="admin-picklist__item">
              <input
                type="checkbox"
                checked={selected.includes(option.id)}
                onChange={() => onToggle(option.id)}
              />
              <span>{option.fullname}</span>
            </label>
          ))
        )}
      </div>
    </div>
  )
}

export default function GroupsAdminPage() {
  const [search, setSearch] = useState('')
  const [actionError, setActionError] = useState('')
  const [editing, setEditing] = useState<Group | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [formGroup, setFormGroup] = useState<Group | null>(null)
  const [teacherIds, setTeacherIds] = useState<number[]>([])
  const [assistantIds, setAssistantIds] = useState<number[]>([])
  const [studentIds, setStudentIds] = useState<number[]>([])
  const [saving, setSaving] = useState(false)
  const confirm = useConfirm()
  const result = useResultDialog()

  const groups = useApi<Group[]>(useCallback(() => groupsApi.list(), []))
  // Ro'yxatlar faqat faol xodimlarni qaytaradi — tanlash uchun shular kerak.
  const teachers = useApi<Teacher[]>(
    useCallback(() => teachersApi.list().catch(() => [] as Teacher[]), []),
  )
  const assistants = useApi<Assistant[]>(
    useCallback(() => assistantsApi.list().catch(() => [] as Assistant[]), []),
  )
  const students = useApi<Student[]>(
    useCallback(() => studentsApi.list().catch(() => [] as Student[]), []),
  )

  const list = (groups.data ?? []).filter((g) =>
    `${g.name} ${g.course?.name ?? ''}`.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const paged = usePagedList(list)

  /**
   * Dialog ochilganda guruhning hozirgi a'zolari belgilanadi. Nofaol
   * (o'chirilgan) a'zolar ro'yxatda ko'rinmaydi, shuning uchun ular
   * belgilanmaydi ham — backend esa ularning a'zoligini saqlab qoladi.
   */
  useEffect(() => {
    const pick = (members: GroupMember[] | undefined, options: { id: number }[]) =>
      (members ?? []).map((m) => m.id).filter((id) => options.some((o) => o.id === id))

    setTeacherIds(pick(editing?.teachers, teachers.data ?? []))
    setAssistantIds(pick(editing?.assistants, assistants.data ?? []))
    setStudentIds(pick(editing?.students, students.data ?? []))
    setActionError('')
  }, [editing, teachers.data, assistants.data, students.data])

  const toggle = (setter: typeof setTeacherIds) => (id: number) =>
    setter((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]))

  const handleSave = async () => {
    if (!editing) return

    setSaving(true)
    setActionError('')
    try {
      await groupsApi.update(editing.id, {
        teachers: teacherIds,
        assistants: assistantIds,
        students: studentIds,
      })
      setEditing(null)
      groups.reload()
      result.show('Muvaffaqiyatli biriktirildi')
    } catch (err) {
      setActionError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const openForm = (group: Group | null) => {
    setFormGroup(group)
    setActionError('')
    setFormOpen(true)
  }

  const askDelete = (group: Group) =>
    confirm.ask({
      text: `«${group.name}» guruhi o‘chiriladi.`,
      run: async () => {
        setActionError('')
        try {
          await groupsApi.remove(group.id)
          groups.reload()
        } catch (err) {
          setActionError(apiErrorMessage(err))
          throw err
        }
      },
    })

  const handleExport = () =>
    exportXls(
      'Guruhlar',
      ['ID', 'Guruh', 'Kurs', 'Jadval', 'Xona', 'Mentor', 'Assistent', 'O’quvchilar'],
      list.map((g) => [
        g.id,
        g.name,
        g.course?.name ?? '',
        schedule(g),
        g.room?.name ?? '',
        names(g.teachers),
        names(g.assistants),
        g.students_count ?? 0,
      ]),
    )

  return (
    <>
      <ListPage
        title="Guruhlar"
        crumbs={['Guruhlar']}
        action={<AddButton onClick={() => openForm(null)}>Yangi guruh</AddButton>}
        searchPlaceholder="Guruh qidirish..."
        onSearch={(v) => {
          setSearch(v)
          paged.reset()
        }}
        pager={paged}
        onExport={handleExport}
      >
        {actionError && !editing && (
          <p className="admin-datastate admin-datastate--error">{actionError}</p>
        )}

        <DataState
          loading={groups.loading}
          error={groups.error}
          empty={list.length === 0}
          emptyText={search ? 'Qidiruv bo‘yicha topilmadi' : 'Hozircha guruh yo‘q'}
          onRetry={groups.reload}
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Guruh</TableCell>
                    <TableCell>Kurs</TableCell>
                    <TableCell>Jadval</TableCell>
                    <TableCell>Xona</TableCell>
                    <TableCell>Mentor</TableCell>
                    <TableCell>Assistent</TableCell>
                    <TableCell>O’quvchilar</TableCell>
                    <TableCell>Amallar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paged.rows.map((g, i) => (
                    <TableRow key={g.id} style={rowStagger(i)}>
                      <TableCell>{g.id}</TableCell>
                      <TableCell className="cell-strong">{g.name}</TableCell>
                      <TableCell>{g.course?.name ?? '—'}</TableCell>
                      <TableCell>{schedule(g)}</TableCell>
                      <TableCell>{g.room?.name ?? '—'}</TableCell>
                      <TableCell>{names(g.teachers)}</TableCell>
                      <TableCell>{names(g.assistants)}</TableCell>
                      <TableCell>{g.students_count ?? 0} ta</TableCell>
                      <TableCell>
                        <div className="admin-rowactions">
                          <AdminButton
                            variant="soft"
                            size="sm"
                            onClick={() => setEditing(g)}
                            startIcon={<GroupAddOutlined sx={{ fontSize: 18 }} />}
                          >
                            Biriktirish
                          </AdminButton>
                          <RowActions onEdit={() => openForm(g)} onDelete={() => askDelete(g)} />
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

      <AdminDialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `«${editing.name}» guruhiga biriktirish` : 'Biriktirish'}
        maxWidth="sm"
        footer={
          <AdminButton onClick={handleSave} loading={saving} startIcon={<CheckOutlined />}>
            Saqlash
          </AdminButton>
        }
      >
        <PickList
          label="Mentorlar"
          options={teachers.data ?? []}
          selected={teacherIds}
          onToggle={toggle(setTeacherIds)}
          emptyText="Faol mentor yo‘q"
        />
        <PickList
          label="Assistentlar"
          options={assistants.data ?? []}
          selected={assistantIds}
          onToggle={toggle(setAssistantIds)}
          emptyText="Faol assistent yo‘q"
        />
        <PickList
          label="O’quvchilar"
          options={students.data ?? []}
          selected={studentIds}
          onToggle={toggle(setStudentIds)}
          emptyText="Faol o‘quvchi yo‘q"
        />
        <p className="admin-field__hint">
          Belgilanmaganlari guruhdan olib tashlanadi.
        </p>
        {actionError && <p className="admin-dialog__error">{actionError}</p>}
      </AdminDialog>

      <GroupFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        group={formGroup}
        onSaved={() => {
          groups.reload()
          result.show(formGroup ? 'Muvaffaqiyatli o’zgartirildi' : 'Guruh yaratildi')
        }}
      />

      {confirm.node}
      {result.node}
    </>
  )
}
