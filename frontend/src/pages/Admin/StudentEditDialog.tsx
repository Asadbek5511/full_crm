import { useCallback, useEffect, useState } from 'react'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import { AdminButton, AdminDialog, Field, formatRole } from './adminUi'
import {
  apiErrorMessage,
  coursesApi,
  groupsApi,
  studentGroupApi,
  studentsApi,
  type Course,
  type Group,
  type Student,
} from '../../api'
import { useApi } from '../../api/useApi'

type Errors = { fullname?: string; contact?: string }

const REQUIRED = 'To’liq kiritilmadi'

/** Dizayndagi «Tahrirlash» oynasi — o'quvchi ma'lumotlari va kursga biriktirish. */
export default function StudentEditDialog({
  student,
  onClose,
  onSaved,
}: {
  student: Student | null
  onClose: () => void
  onSaved: () => void
}) {
  const [fullname, setFullname] = useState('')
  const [contact, setContact] = useState('')
  const [courseId, setCourseId] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // Oyna yopiq turganda ro'yxatlar so'ralmaydi — sahifa yuklanishi yengil qoladi.
  const open = Boolean(student)
  const courses = useApi<Course[]>(
    useCallback(() => (open ? coursesApi.list() : Promise.resolve([])), [open]),
    [open],
  )
  const groups = useApi<Group[]>(
    useCallback(() => (open ? groupsApi.list() : Promise.resolve([])), [open]),
    [open],
  )

  useEffect(() => {
    if (student) {
      setFullname(student.fullname)
      setContact(student.contact ?? '')
      setCourseId('')
      setErrors({})
      setError('')
    }
  }, [student])

  const handleSave = async () => {
    if (!student) return

    const next: Errors = {}
    if (!fullname.trim()) next.fullname = REQUIRED
    if (!/^\+998\d{9}$/.test(contact.replace(/\s/g, ''))) next.contact = 'Format: +998 XX XXX XX XX'

    setErrors(next)
    if (Object.keys(next).length) return

    setSaving(true)
    setError('')
    try {
      await studentsApi.update(student.id, {
        fullname: fullname.trim(),
        contact: contact.replace(/\s/g, ''),
      })

      // Kurs tanlangan bo'lsa — o'quvchi shu kursning faol guruhiga qo'shiladi.
      if (courseId) {
        const group = (groups.data ?? []).find(
          (g) => String(g.courseId) === courseId && (g.status ?? 'ACTIVE') === 'ACTIVE',
        )
        if (!group) throw new Error('Bu kurs uchun faol guruh topilmadi')
        await studentGroupApi.add({ studentIds: [student.id], groupId: group.id })
      }

      onSaved()
      onClose()
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminDialog
      open={Boolean(student)}
      onClose={onClose}
      title="Tahrirlash"
      maxWidth="xs"
      footer={
        <AdminButton onClick={handleSave} loading={saving} startIcon={<CheckOutlined />}>
          Saqlash
        </AdminButton>
      }
    >
      <Field label="F.I.SH" error={errors.fullname}>
        <input
          placeholder="Istamov Xurshid Hazratqul o’g’li"
          value={fullname}
          onChange={(e) => {
            setFullname(e.target.value)
            setErrors((s) => ({ ...s, fullname: undefined }))
          }}
        />
      </Field>

      <Field label="Telefon raqami" error={errors.contact}>
        <input
          placeholder="+998 99 999 99 99"
          value={contact}
          onChange={(e) => {
            setContact(e.target.value)
            setErrors((s) => ({ ...s, contact: undefined }))
          }}
        />
      </Field>

      {/* Rolni admin panelidan o'zgartirib bo'lmaydi — faqat ko'rsatiladi. */}
      <Field label="Rol">
        <input value={formatRole(student?.role)} readOnly />
      </Field>

      <Field label="Kurs" hint={courses.error ?? undefined}>
        <select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
          <option value="">Tanlang</option>
          {(courses.data ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>

      {error && <p className="admin-dialog__error">{error}</p>}
    </AdminDialog>
  )
}
