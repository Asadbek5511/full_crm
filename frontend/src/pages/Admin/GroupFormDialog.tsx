import { useCallback, useEffect, useState } from 'react'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import { AdminButton, AdminDialog, Field } from './adminUi'
import {
  apiErrorMessage,
  coursesApi,
  groupsApi,
  roomsApi,
  type Course,
  type Group,
  type Room,
  type WeekDay,
} from '../../api'
import { useApi } from '../../api/useApi'

/** Backenddagi `WeekDays` enumi — tanlash tartibi hafta bo'yicha. */
export const weekDays: { value: WeekDay; short: string; label: string }[] = [
  { value: 'MONDAY', short: 'Du', label: 'Dushanba' },
  { value: 'TUESDAY', short: 'Se', label: 'Seshanba' },
  { value: 'WEDNESDAY', short: 'Cho', label: 'Chorshanba' },
  { value: 'THURSDAY', short: 'Pa', label: 'Payshanba' },
  { value: 'FRIDAY', short: 'Ju', label: 'Juma' },
  { value: 'SATURDAY', short: 'Sha', label: 'Shanba' },
  { value: 'SUNDAY', short: 'Yak', label: 'Yakshanba' },
]

type FormState = {
  name: string
  courseId: string
  roomId: string
  week_days: WeekDay[]
  start_time: string
  start_date: string
}

const empty: FormState = {
  name: '',
  courseId: '',
  roomId: '',
  week_days: [],
  start_time: '',
  start_date: '',
}

function toForm(group?: Group | null): FormState {
  if (!group) return empty
  return {
    name: group.name ?? '',
    courseId: group.courseId != null ? String(group.courseId) : '',
    roomId: group.roomId != null ? String(group.roomId) : '',
    week_days: group.week_days ?? [],
    start_time: group.start_time ?? '',
    // Backend ISO sana qaytaradi — `<input type="date">` faqat `YYYY-MM-DD` tushunadi.
    start_date: group.start_date ? group.start_date.slice(0, 10) : '',
  }
}

export default function GroupFormDialog({
  open,
  onClose,
  onSaved,
  group,
}: {
  open: boolean
  onClose: () => void
  onSaved?: () => void
  /** Berilsa — tahrirlash rejimi. */
  group?: Group | null
}) {
  const [form, setForm] = useState<FormState>(empty)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [saving, setSaving] = useState(false)

  const courses = useApi<Course[]>(
    useCallback(() => coursesApi.list().catch(() => [] as Course[]), []),
  )
  const rooms = useApi<Room[]>(useCallback(() => roomsApi.list().catch(() => [] as Room[]), []))

  // Dialog har ochilganda forma tanlangan guruhga moslanadi.
  useEffect(() => {
    if (open) {
      setForm(toForm(group))
      setError('')
      setFieldErrors({})
    }
  }, [open, group])

  const set =
    (k: keyof FormState) =>
    (e: { target: { value: string } }) => {
      setFieldErrors((errs) => ({ ...errs, [k]: '' }))
      setForm((f) => ({ ...f, [k]: e.target.value }))
    }

  const toggleDay = (day: WeekDay) => {
    setFieldErrors((errs) => ({ ...errs, week_days: '' }))
    setForm((f) => ({
      ...f,
      week_days: f.week_days.includes(day)
        ? f.week_days.filter((d) => d !== day)
        : // Tartib hafta bo'yicha qoladi — jadval «Du · Cho · Ju» ko'rinishida chiqadi.
          weekDays.map((d) => d.value).filter((d) => d === day || f.week_days.includes(d)),
    }))
  }

  const handleSave = async () => {
    const errs: Partial<Record<keyof FormState, string>> = {}
    if (!form.name.trim()) errs.name = 'To’liq kiritilmadi'
    if (!form.courseId) errs.courseId = 'Kursni tanlang'
    if (!form.roomId) errs.roomId = 'Xonani tanlang'
    if (form.week_days.length === 0) errs.week_days = 'Kamida bitta kun tanlang'
    if (!form.start_time) errs.start_time = 'Vaqtni kiriting'
    if (!form.start_date) errs.start_date = 'Sanani kiriting'

    if (Object.keys(errs).length) {
      setFieldErrors(errs)
      return
    }

    const body = {
      name: form.name.trim(),
      courseId: Number(form.courseId),
      roomId: Number(form.roomId),
      week_days: form.week_days,
      start_time: form.start_time,
      start_date: form.start_date,
    }

    setSaving(true)
    setError('')
    try {
      if (group) await groupsApi.update(group.id, body)
      else await groupsApi.create(body)
      onSaved?.()
      onClose()
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminDialog
      open={open}
      onClose={onClose}
      title={group ? 'Guruhni tahrirlash' : 'Yangi guruh'}
      subtitle="Guruh ma’lumotlarini to’ldiring"
      footer={
        <AdminButton onClick={handleSave} loading={saving} startIcon={<CheckOutlined />}>
          Saqlash
        </AdminButton>
      }
    >
      <Field label="Guruh nomi" error={fieldErrors.name}>
        <input placeholder="Masalan: 12-guruh" value={form.name} onChange={set('name')} />
      </Field>

      <div className="admin-form-grid" style={{ maxWidth: 'none', gap: 16 }}>
        <Field label="Kurs" error={fieldErrors.courseId}>
          <select value={form.courseId} onChange={set('courseId')}>
            <option value="">Tanlang</option>
            {(courses.data ?? []).map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Xona" error={fieldErrors.roomId}>
          <select value={form.roomId} onChange={set('roomId')}>
            <option value="">Tanlang</option>
            {(rooms.data ?? []).map((r) => (
              <option key={r.id} value={String(r.id)}>
                {r.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field
        label="Dars kunlari"
        error={fieldErrors.week_days}
        hint="Bir nechtasini tanlash mumkin"
      >
        <div className="admin-daypicker">
          {weekDays.map((d) => (
            <button
              key={d.value}
              type="button"
              title={d.label}
              aria-pressed={form.week_days.includes(d.value)}
              className={`admin-daypicker__day${
                form.week_days.includes(d.value) ? ' is-active' : ''
              }`}
              onClick={() => toggleDay(d.value)}
            >
              {d.short}
            </button>
          ))}
        </div>
      </Field>

      <div className="admin-form-grid" style={{ maxWidth: 'none', gap: 16 }}>
        <Field label="Dars vaqti" error={fieldErrors.start_time}>
          <input type="time" value={form.start_time} onChange={set('start_time')} />
        </Field>
        <Field label="Boshlanish sanasi" error={fieldErrors.start_date}>
          <input type="date" value={form.start_date} onChange={set('start_date')} />
        </Field>
      </div>

      <p className="admin-field__hint">
        Mentor, assistent va o’quvchilar guruh saqlangach «Biriktirish» orqali qo’shiladi.
      </p>

      {error && <p className="admin-dialog__error">{error}</p>}
    </AdminDialog>
  )
}
