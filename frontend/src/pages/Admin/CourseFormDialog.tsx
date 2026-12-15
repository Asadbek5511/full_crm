import { useCallback, useEffect, useState } from 'react'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import FileUpload from '../../components/FileUpload'
import { AdminButton, AdminDialog, Field } from './adminUi'
import {
  apiErrorMessage,
  categoriesApi,
  coursesApi,
  teachersApi,
  courseLevelLabels,
  type Category,
  type Course,
  type CourseLevel,
  type Teacher,
} from '../../api'
import { useApi } from '../../api/useApi'

type FormState = {
  name: string
  categoryId: string
  teacherId: string
  price: string
  duration_month: string
  duration_hours: string
  description: string
  photo: string | null
  intro_video: string | null
  level: CourseLevel
}

const empty: FormState = {
  name: '',
  categoryId: '',
  teacherId: '',
  price: '',
  duration_month: '',
  duration_hours: '',
  description: '',
  photo: null,
  intro_video: null,
  level: 'BEGINNER',
}

function toForm(course?: Course | null): FormState {
  if (!course) return empty
  return {
    name: course.name ?? '',
    categoryId: course.categoryId != null ? String(course.categoryId) : '',
    teacherId: course.teacherId != null ? String(course.teacherId) : '',
    price: course.price ?? '',
    duration_month: course.duration_month != null ? String(course.duration_month) : '',
    duration_hours: course.duration_hours != null ? String(course.duration_hours) : '',
    description: course.description ?? '',
    photo: course.photo ?? null,
    intro_video: course.intro_video ?? null,
    level: course.level ?? 'BEGINNER',
  }
}

export default function CourseFormDialog({
  open,
  onClose,
  onSaved,
  course,
}: {
  open: boolean
  onClose: () => void
  onSaved?: () => void
  /** Berilsa — tahrirlash rejimi. */
  course?: Course | null
}) {
  const [form, setForm] = useState<FormState>(empty)
  const [error, setError] = useState('')
  const [nameError, setNameError] = useState('')
  const [saving, setSaving] = useState(false)

  const categories = useApi<Category[]>(
    useCallback(() => categoriesApi.list().catch(() => [] as Category[]), []),
  )
  const teachers = useApi<Teacher[]>(
    useCallback(() => teachersApi.list().catch(() => [] as Teacher[]), []),
  )

  // Dialog har ochilganda formani tanlangan kursga moslaymiz.
  useEffect(() => {
    if (open) {
      setForm(toForm(course))
      setError('')
      setNameError('')
    }
  }, [open, course])

  const set =
    (k: keyof FormState) =>
    (e: { target: { value: string } }) => {
      if (k === 'name') setNameError('')
      setForm((f) => ({ ...f, [k]: e.target.value }))
    }

  const handleSave = async () => {
    if (!form.name.trim()) {
      setNameError('To’liq kiritilmadi')
      return
    }

    const body = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      // Bo'sh satr yuboriladi: `undefined` JSON'dan tushib qolib, eski rasm qolib ketardi.
      photo: form.photo ?? '',
      // Backend price'ni satr (Decimal) sifatida kutadi.
      price: String(Number(form.price.replace(/\s/g, '')) || 0),
      duration_month: Number(form.duration_month) || 0,
      duration_hours: Number(form.duration_hours) || 0,
      categoryId: form.categoryId ? Number(form.categoryId) : undefined,
      teacherId: form.teacherId ? Number(form.teacherId) : undefined,
      intro_video: form.intro_video ?? '',
      level: form.level,
    }

    setSaving(true)
    setError('')
    try {
      if (course) await coursesApi.update(course.id, body)
      else await coursesApi.create(body)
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
      title={course ? 'Tahrirlash' : 'Qo’shish'}
      subtitle="Kurs ma’lumotlarini to’ldiring"
      footer={
        <AdminButton onClick={handleSave} loading={saving} startIcon={<CheckOutlined />}>
          Saqlash
        </AdminButton>
      }
    >
      <FileUpload
        label="Banner"
        accept="image"
        value={form.photo}
        onChange={(file) => setForm((f) => ({ ...f, photo: file?.filename ?? null }))}
      />

      <FileUpload
        label="Intro video"
        accept="video"
        hint=".mp4, .mov yoki .webm"
        value={form.intro_video}
        onChange={(file) => setForm((f) => ({ ...f, intro_video: file?.filename ?? null }))}
      />

      <Field label="Kurs nomi" error={nameError}>
        <input placeholder="Kiriting" value={form.name} onChange={set('name')} />
      </Field>

      <div className="admin-form-grid" style={{ maxWidth: 'none', gap: 16 }}>
        <Field label="Kategoriya">
          <select value={form.categoryId} onChange={set('categoryId')}>
            <option value="">Tanlang</option>
            {(categories.data ?? []).map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Darajasi">
          <select value={form.level} onChange={set('level')}>
            {(Object.keys(courseLevelLabels) as CourseLevel[]).map((level) => (
              <option key={level} value={level}>
                {courseLevelLabels[level]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Narxi">
          <input placeholder="250 000 so’m" value={form.price} onChange={set('price')} />
        </Field>
      </div>

      <Field label="Mentor">
        <select value={form.teacherId} onChange={set('teacherId')}>
          <option value="">Tanlang</option>
          {(teachers.data ?? []).map((t) => (
            <option key={t.id} value={String(t.id)}>
              {t.fullname}
            </option>
          ))}
        </select>
      </Field>

      <div className="admin-form-grid" style={{ maxWidth: 'none', gap: 16 }}>
        <Field label="Davomiyligi (oy)">
          <input placeholder="6" value={form.duration_month} onChange={set('duration_month')} />
        </Field>
        <Field label="Davomiyligi (soat)">
          <input placeholder="144" value={form.duration_hours} onChange={set('duration_hours')} />
        </Field>
      </div>

      <Field label="Kurs haqida" textarea>
        <textarea
          rows={3}
          placeholder="Kiriting"
          value={form.description}
          onChange={set('description')}
        />
      </Field>

      {error && <p className="admin-dialog__error">{error}</p>}
    </AdminDialog>
  )
}
