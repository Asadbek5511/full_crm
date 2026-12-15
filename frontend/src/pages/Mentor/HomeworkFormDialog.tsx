import { useEffect, useRef, useState } from 'react'
import IconButton from '@mui/material/IconButton'
import CloudUploadOutlined from '@mui/icons-material/CloudUploadOutlined'
import MovieOutlined from '@mui/icons-material/MovieOutlined'
import CloseOutlined from '@mui/icons-material/CloseOutlined'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import { AdminButton, AdminDialog, Field } from '../Admin/adminUi'
import { apiErrorMessage, homeworksApi, type MentorLesson } from '../../api'
import '../../components/fileUpload.css'

/** Backenddagi `MAX_VIDEO_SIZE` va `VIDEO_TYPES` bilan bir xil bo'lishi shart. */
const MAX_MB = 200
const VIDEO_ACCEPT = 'video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm'
const VIDEO_EXT = /\.(mp4|mov|webm)$/i

const humanSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`

/**
 * Darsga uy vazifasi biriktirish oynasi. Fayl darrov yuklanmaydi — backend
 * vazifa matni bilan bitta multipart so'rovda kutadi, shuning uchun "Saqlash"
 * bosilguncha tanlangan `File` shu yerda saqlanib turadi.
 */
export default function HomeworkFormDialog({
  lesson,
  onClose,
  onSaved,
}: {
  lesson: MentorLesson | null
  onClose: () => void
  onSaved: () => void
}) {
  const [description, setDescription] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [dragging, setDragging] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setDescription('')
    setFile(null)
    setError('')
    setDragging(false)
  }, [lesson])

  const pick = (picked?: File | null) => {
    if (!picked) return

    // Sudrab tashlanganda brauzer `accept` ni tekshirmaydi — o'zimiz tekshiramiz.
    if (!picked.type.startsWith('video/') && !VIDEO_EXT.test(picked.name)) {
      setError('Faqat video fayl yuklash mumkin: .mp4, .mov yoki .webm')
      return
    }

    if (picked.size > MAX_MB * 1024 * 1024) {
      setError(`Video hajmi ${MAX_MB} MB dan oshmasligi kerak`)
      return
    }

    setError('')
    setFile(picked)
  }

  const clearFile = () => {
    setFile(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  const submit = async () => {
    if (!lesson || !description.trim()) return

    setSaving(true)
    setError('')
    try {
      const body = new FormData()
      body.append('lessonId', String(lesson.id))
      body.append('description', description.trim())
      // Backend maydonni `video` deb kutadi — dars videosidan farqlash uchun.
      if (file) body.append('video', file)

      await homeworksApi.create(lesson.group.id, body)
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
      open={Boolean(lesson)}
      onClose={onClose}
      title="Uyga vazifa berish"
      maxWidth="xs"
      footer={
        <AdminButton
          onClick={submit}
          loading={saving}
          disabled={!description.trim()}
          startIcon={<CheckOutlined />}
        >
          Saqlash
        </AdminButton>
      }
    >
      {/* Dars va guruh o'zgartirilmaydi — qaysi darsga vazifa berilayotgani ko'rinib tursin. */}
      <Field label="Dars">
        <input value={lesson?.topic ?? ''} readOnly disabled />
      </Field>
      <Field label="Guruh">
        <input value={lesson?.group.name ?? ''} readOnly disabled />
      </Field>

      <Field label="Vazifa matni" textarea>
        <textarea
          rows={3}
          autoFocus
          placeholder="Masalan: 3-mavzu bo‘yicha 5 ta topshiriqni bajaring"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </Field>

      <div className="fu">
        <span className="fu__label">Vazifa videosi (ixtiyoriy)</span>

        {file ? (
          <div className="fu__preview">
            <span className="fu__file-icon">
              <MovieOutlined />
            </span>
            <span className="fu__name">
              {file.name}
              <br />
              <span className="fu__hint">{humanSize(file.size)}</span>
            </span>
            <IconButton size="small" onClick={clearFile} aria-label="O‘chirish">
              <CloseOutlined fontSize="small" />
            </IconButton>
          </div>
        ) : (
          <div
            className={`fu__drop${dragging ? ' fu__drop--over' : ''}`}
            style={{ cursor: 'pointer' }}
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click()
            }}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              pick(e.dataTransfer.files?.[0])
            }}
          >
            <input
              ref={inputRef}
              type="file"
              hidden
              accept={VIDEO_ACCEPT}
              onChange={(e) => pick(e.target.files?.[0])}
            />
            <CloudUploadOutlined className="fu__icon" />
            <span className="fu__text">Bu yerga bosing yoki videoni suring</span>
            <span className="fu__hint">.mp4, .mov yoki .webm · maks {MAX_MB} MB</span>
          </div>
        )}
      </div>

      {error && <p className="admin-dialog__error">{error}</p>}
    </AdminDialog>
  )
}
