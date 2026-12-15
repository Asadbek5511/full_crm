import { useCallback, useEffect, useState } from 'react'
import Dialog from '@mui/material/Dialog'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import EditOutlined from '@mui/icons-material/EditOutlined'
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined'
import CloseOutlined from '@mui/icons-material/CloseOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import ImageOutlined from '@mui/icons-material/ImageOutlined'
import MovieOutlined from '@mui/icons-material/MovieOutlined'
import { AdminButton, AdminDialog, DetailRow, Field } from './adminUi'
import {
  apiErrorMessage,
  assistantsApi,
  coursesApi,
  courseLevelLabels,
  fileUrl,
  type Assistant,
  type Course,
} from '../../api'
import { useApi } from '../../api/useApi'

const formatPrice = (price?: string) => {
  const value = Number(price)
  return !price || Number.isNaN(value) ? '—' : `${value.toLocaleString('ru-RU')} so’m`
}

const formatDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString('uz-UZ', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : '—'

/** Dizayndagi «Assistent biriktirish» oynasi. */
function AssistantDialog({
  course,
  onClose,
  onSaved,
}: {
  course: Course | null
  onClose: () => void
  onSaved: () => void
}) {
  const [assistantId, setAssistantId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const assistants = useApi<Assistant[]>(
    useCallback(() => assistantsApi.list().catch(() => [] as Assistant[]), []),
  )

  useEffect(() => {
    setAssistantId(course?.assistantId != null ? String(course.assistantId) : '')
    setError('')
  }, [course])

  const save = async () => {
    if (!course) return
    if (!assistantId) {
      setError('Assistentni tanlang')
      return
    }

    setSaving(true)
    setError('')
    try {
      await coursesApi.update(course.id, { assistantId: Number(assistantId) })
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
      open={Boolean(course)}
      onClose={onClose}
      title="Assistent biriktirish"
      maxWidth="xs"
      footer={
        <AdminButton onClick={save} loading={saving} startIcon={<CheckOutlined />}>
          Saqlash
        </AdminButton>
      }
    >
      <Field label="Assistent tanlang">
        <select value={assistantId} onChange={(e) => setAssistantId(e.target.value)}>
          <option value="">Tanlang</option>
          {(assistants.data ?? []).map((a) => (
            <option key={a.id} value={String(a.id)}>
              {a.fullname}
            </option>
          ))}
        </select>
      </Field>
      {error && <p className="admin-dialog__error">{error}</p>}
    </AdminDialog>
  )
}

/**
 * Dizayndagi «Batafsil» oynasi: banner, fayl yorliqlari va kurs ma'lumotlari.
 * Sarlavha yonidagi tugmalar — tahrirlash va o'chirish.
 */
export default function CourseViewDialog({
  course,
  onClose,
  onEdit,
  onDelete,
  onChanged,
}: {
  course: Course | null
  onClose: () => void
  onEdit: (course: Course) => void
  onDelete: (course: Course) => void
  onChanged: () => void
}) {
  const [assigning, setAssigning] = useState<Course | null>(null)
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => setError(''), [course])

  const removeAssistant = async () => {
    if (!course) return

    setRemoving(true)
    setError('')
    try {
      await coursesApi.update(course.id, { assistantId: null })
      onChanged()
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setRemoving(false)
    }
  }

  const banner = fileUrl(course?.photo)

  return (
    <>
      <Dialog
        open={Boolean(course) && !assigning}
        onClose={onClose}
        fullWidth
        maxWidth="sm"
        className="admin-dialog"
      >
        {course && (
          <>
            <div className="admin-dialog__head">
              <h2>Batafsil</h2>
              <div className="admin-rowactions">
                <button
                  type="button"
                  className="admin-actionbtn admin-actionbtn--view"
                  aria-label="Bannerni ochish"
                  title="Bannerni ochish"
                  disabled={!banner}
                  onClick={() => banner && window.open(banner, '_blank')}
                >
                  <VisibilityOutlined />
                </button>
                <button
                  type="button"
                  className="admin-actionbtn admin-actionbtn--edit"
                  aria-label="Tahrirlash"
                  title="Tahrirlash"
                  onClick={() => onEdit(course)}
                >
                  <EditOutlined />
                </button>
                <button
                  type="button"
                  className="admin-actionbtn admin-actionbtn--delete"
                  aria-label="O‘chirish"
                  title="O‘chirish"
                  onClick={() => onDelete(course)}
                >
                  <DeleteOutlineOutlined />
                </button>
                <button
                  type="button"
                  className="admin-actionbtn"
                  aria-label="Yopish"
                  title="Yopish"
                  onClick={onClose}
                >
                  <CloseOutlined />
                </button>
              </div>
            </div>

            <div className="admin-dialog__body">
              <div className="admin-field">
                <label>Kurs nomi</label>
                <strong className="cd-view__name">{course.name}</strong>
              </div>

              {banner && <img className="cd-view__banner" src={banner} alt="" />}

              <div className="cd-view__files">
                {course.photo && (
                  <a
                    className="cd-view__file"
                    href={banner}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ImageOutlined sx={{ fontSize: 18 }} />
                    {course.photo}
                  </a>
                )}
                {course.intro_video && (
                  <a
                    className="cd-view__file"
                    href={fileUrl(course.intro_video)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MovieOutlined sx={{ fontSize: 18 }} />
                    {course.intro_video}
                  </a>
                )}
              </div>

              <div className="admin-detail-grid">
                <DetailRow
                  label="Darajasi"
                  value={courseLevelLabels[course.level ?? 'BEGINNER']}
                />
                <DetailRow label="Narxi" value={formatPrice(course.price)} />
                <DetailRow label="Sana" value={formatDate(course.created_at)} />
                <DetailRow label="Kategoriya" value={course.category?.name ?? 'Kategoriyasiz'} />
                <DetailRow label="Mentor" value={course.teacher?.fullname ?? 'Biriktirilmagan'} />
                <DetailRow
                  label="Assistent"
                  value={
                    course.assistant ? (
                      <span className="cd-view__assistant">
                        {course.assistant.fullname}
                        <button
                          type="button"
                          className="admin-actionbtn admin-actionbtn--delete"
                          aria-label="Assistentni olib tashlash"
                          title="Olib tashlash"
                          disabled={removing}
                          onClick={removeAssistant}
                        >
                          <DeleteOutlineOutlined />
                        </button>
                      </span>
                    ) : (
                      <AdminButton size="sm" onClick={() => setAssigning(course)}>
                        Biriktirish
                      </AdminButton>
                    )
                  }
                />
                <DetailRow label="Bo’limlar soni" value={`${course._count?.sections ?? 0} ta`} />
                <DetailRow
                  label="Holati"
                  value={course.status === 'ACTIVE' || !course.status ? 'Faol' : 'Nofaol'}
                />
              </div>

              {error && <p className="admin-dialog__error">{error}</p>}
            </div>
          </>
        )}
      </Dialog>

      <AssistantDialog
        course={assigning}
        onClose={() => setAssigning(null)}
        onSaved={onChanged}
      />
    </>
  )
}
