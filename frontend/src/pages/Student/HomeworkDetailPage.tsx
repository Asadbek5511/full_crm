import { useCallback, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import MovieOutlined from '@mui/icons-material/MovieOutlined'
import CloudUploadOutlined from '@mui/icons-material/CloudUploadOutlined'
import InsertDriveFileOutlined from '@mui/icons-material/InsertDriveFileOutlined'
import CloseOutlined from '@mui/icons-material/CloseOutlined'
import { PageHeader, DataState, Field, StatusChip, useResultDialog } from '../Admin/adminUi'
import {
  apiErrorMessage,
  fileUrl,
  studentSelfApi,
  type StudentLesson,
} from '../../api'
import { useApi } from '../../api/useApi'
import { useLang } from '../../i18n/useLang'
import '../../components/fileUpload.css'

/** Javob fayli uchun chegara — backenddagi `MAX_FILE_SIZE` bilan bir xil. */
const MAX_MB = 10

const statusTone = (status: StudentLesson['homeworkStatus']) => {
  if (status === 'Qabul qilingan') return 'success' as const
  if (status === 'Qaytarilgan') return 'error' as const
  return status === 'Kutayotgan' ? ('info' as const) : ('neutral' as const)
}

type Detail = { lesson: StudentLesson; groupName: string }

/**
 * O'quvchining uy vazifasini topshirish sahifasi: ustoz bergan vazifa matni,
 * video va javob yuborish formasi. Marshrut parametri — dars id'si.
 */
export default function HomeworkDetailPage() {
  const { id } = useParams()
  const lessonId = Number(id)
  const navigate = useNavigate()
  const { t } = useLang()
  const result = useResultDialog()

  const [description, setDescription] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const detail = useApi<Detail | null>(
    useCallback(async () => {
      const groups = await studentSelfApi.myGroups()

      for (const group of groups) {
        const lessons = await studentSelfApi.groupLessons(group.id)
        const lesson = lessons.find((l) => l.id === lessonId)

        if (lesson) return { lesson, groupName: group.name }
      }

      return null
    }, [lessonId]),
    [lessonId],
  )

  const lesson = detail.data?.lesson
  const homework = lesson?.homework ?? null
  const submitted = lesson?.homeworkStatus !== 'Bajarilmagan'

  const pick = (picked?: File | null) => {
    if (!picked) return

    if (picked.size > MAX_MB * 1024 * 1024) {
      setError(t('Fayl hajmi 10 MB dan oshmasligi kerak'))
      return
    }

    setError('')
    setFile(picked)
  }

  const submit = async () => {
    if (!lesson || !homework) return

    if (!description.trim()) {
      setError(t('Javobingizni yozing'))
      return
    }

    setSaving(true)
    setError('')
    try {
      const body = new FormData()
      body.append('description', description.trim())
      if (file) body.append('file', file)

      await studentSelfApi.submitHomework(lesson.id, homework.id, body)
      setDescription('')
      setFile(null)
      detail.reload()
      result.show(t('Vazifa topshirildi'))
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        homeTo="/student/my-courses"
        crumbs={[t('Uy vazifalari'), lesson?.topic ?? t('Vazifa')]}
        title={lesson?.topic ?? t('Uy vazifasi')}
      />

      <DataState
        loading={detail.loading}
        error={detail.error}
        onRetry={detail.reload}
        empty={!lesson || !homework}
        emptyText={t('Bu dars uchun vazifa topilmadi')}
      >
        {lesson && homework && (
          <>
            <div className="admin-card" style={{ padding: 20, marginBottom: 18 }}>
              <div className="admin-detail-grid">
                <div className="admin-detail__row">
                  <span className="admin-detail__label">{t('Guruh')}</span>
                  <span className="admin-detail__value">{detail.data?.groupName}</span>
                </div>
                <div className="admin-detail__row">
                  <span className="admin-detail__label">{t('Holati')}</span>
                  <span className="admin-detail__value">
                    <StatusChip
                      label={lesson.homeworkStatus}
                      tone={statusTone(lesson.homeworkStatus)}
                    />
                  </span>
                </div>
              </div>

              <div className="admin-field" style={{ marginTop: 16 }}>
                <label>{t('Vazifa')}</label>
                <p style={{ margin: 0 }}>{homework.description}</p>
              </div>

              {homework.video && (
                <a
                  className="stud-hw__video"
                  style={{ marginTop: 10 }}
                  href={fileUrl(homework.video)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MovieOutlined sx={{ fontSize: 18 }} />
                  {t('Vazifa videosi')}
                </a>
              )}
            </div>

            <div className="admin-card" style={{ padding: 20 }}>
              <h3 style={{ marginTop: 0 }}>
                {submitted ? t('Qayta topshirish') : t('Javobingizni yuboring')}
              </h3>

              <Field label={t('Javob matni')} textarea>
                <textarea
                  rows={4}
                  placeholder={t('Bajarilgan ish haqida yozing...')}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Field>

              <div className="fu" style={{ marginTop: 14 }}>
                <span className="fu__label">{t('Fayl (ixtiyoriy)')}</span>

                {file ? (
                  <div className="fu__preview">
                    <span className="fu__file-icon">
                      <InsertDriveFileOutlined />
                    </span>
                    <span className="fu__name">{file.name}</span>
                    <IconButton
                      size="small"
                      onClick={() => {
                        setFile(null)
                        if (inputRef.current) inputRef.current.value = ''
                      }}
                      aria-label={t('O‘chirish')}
                    >
                      <CloseOutlined fontSize="small" />
                    </IconButton>
                  </div>
                ) : (
                  <div
                    className="fu__drop"
                    style={{ cursor: 'pointer' }}
                    role="button"
                    tabIndex={0}
                    onClick={() => inputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click()
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      pick(e.dataTransfer.files?.[0])
                    }}
                  >
                    <input
                      ref={inputRef}
                      type="file"
                      hidden
                      accept="image/*,.pdf,.zip,.doc,.docx,.txt"
                      onChange={(e) => pick(e.target.files?.[0])}
                    />
                    <CloudUploadOutlined className="fu__icon" />
                    <span className="fu__text">{t('Bu yerga bosing yoki faylni suring')}</span>
                    <span className="fu__hint">{t('Rasm, PDF, ZIP, DOC')} · maks {MAX_MB} MB</span>
                  </div>
                )}
              </div>

              {error && <p className="admin-dialog__error">{error}</p>}

              <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
                <Button
                  variant="contained"
                  disabled={saving || !description.trim()}
                  onClick={submit}
                  sx={{ borderRadius: '8px', height: 44, px: '20px' }}
                >
                  {saving ? t('Yuborilmoqda…') : t('Topshirish')}
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => navigate(-1)}
                  sx={{ borderRadius: '8px', height: 44, color: '#344054', borderColor: '#e0e3e6' }}
                >
                  {t('Orqaga')}
                </Button>
              </div>
            </div>
          </>
        )}
      </DataState>

      {result.node}
    </>
  )
}
