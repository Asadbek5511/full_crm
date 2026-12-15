import { useRef, useState } from 'react'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import CloudUploadOutlined from '@mui/icons-material/CloudUploadOutlined'
import InsertDriveFileOutlined from '@mui/icons-material/InsertDriveFileOutlined'
import CloseOutlined from '@mui/icons-material/CloseOutlined'
import { apiErrorMessage, fileUrl, uploadApi, type UploadedFile } from '../api'
import './fileUpload.css'

type FileUploadProps = {
  label?: string
  hint?: string
  /** `image` — faqat rasm, `video` — faqat video, `file` — rasm va hujjatlar. */
  accept?: 'image' | 'file' | 'video'
  /** Mavjud fayl nomi (tahrirlash rejimida). */
  value?: string | null
  onChange: (file: UploadedFile | null) => void
  disabled?: boolean
  /** Katta drop-zona o'rniga oddiy tugma — profil kartasi kabi tor joylar uchun. */
  compact?: boolean
}

const MAX_MB = 10
/** Video fayllar uchun backenddagi chegara — 200 MB. */
const MAX_VIDEO_MB = 200

const acceptAttr = (accept: 'image' | 'file' | 'video') =>
  accept === 'image'
    ? 'image/*'
    : accept === 'video'
      ? 'video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm'
      : 'image/*,.pdf,.zip,.doc,.docx,.txt'

export default function FileUpload({
  label = 'Fayl yuklash',
  hint,
  accept = 'file',
  value,
  onChange,
  disabled,
  compact,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [uploaded, setUploaded] = useState<UploadedFile | null>(null)
  const [dragging, setDragging] = useState(false)

  const current = uploaded?.filename ?? value ?? null
  const isImage = accept === 'image' || /\.(png|jpe?g|svg|webp|gif)$/i.test(current ?? '')

  const limitMb = accept === 'video' ? MAX_VIDEO_MB : MAX_MB

  const handleFile = async (file: File) => {
    if (accept === 'video' && !file.type.startsWith('video/') && !/\.(mp4|mov|webm)$/i.test(file.name)) {
      setError('Faqat video fayl yuklash mumkin: .mp4, .mov yoki .webm')
      return
    }

    if (file.size > limitMb * 1024 * 1024) {
      setError(`Fayl hajmi ${limitMb} MB dan oshmasligi kerak`)
      return
    }

    setError('')
    setUploading(true)
    try {
      const result = accept === 'image' ? await uploadApi.image(file) : await uploadApi.file(file)
      setUploaded(result)
      onChange(result)
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  const clear = async () => {
    // Faqat shu sessiyada yuklangan faylni serverdan o'chiramiz —
    // avvaldan biriktirilgan fayl boshqa yozuvlarda ishlatilayotgan bo'lishi mumkin.
    if (uploaded) {
      try {
        await uploadApi.remove(uploaded.filename)
      } catch {
        // O'chirilmasa ham forma holatini tozalaymiz.
      }
    }
    setUploaded(null)
    setError('')
    onChange(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  // Ixcham rejim: bitta tugma, drop-zonasiz. Rasm allaqachon bo'lsa ham
  // "o'zgartirish" imkonini beradi.
  if (compact) {
    return (
      <div className="fu fu--compact">
        <input
          ref={inputRef}
          type="file"
          hidden
          accept={acceptAttr(accept)}
          disabled={disabled || uploading}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFile(file)
          }}
        />
        <Button
          variant="outlined"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || uploading}
          startIcon={
            uploading ? <CircularProgress size={16} /> : <CloudUploadOutlined fontSize="small" />
          }
          sx={{ borderRadius: '8px', height: 44, color: '#344054', borderColor: '#e0e3e6' }}
        >
          {uploading ? 'Yuklanmoqda…' : (label ?? 'Rasm yuklash')}
        </Button>
        {current && (
          <Button size="small" onClick={clear} disabled={disabled} sx={{ textTransform: 'none' }}>
            O‘chirish
          </Button>
        )}
        {error && <span className="fu__error">{error}</span>}
      </div>
    )
  }

  if (current) {
    return (
      <div className="fu">
        {label && <span className="fu__label">{label}</span>}
        <div className="fu__preview">
          {isImage ? (
            <img src={fileUrl(current)} alt="" />
          ) : (
            <span className="fu__file-icon">
              <InsertDriveFileOutlined />
            </span>
          )}
          <span className="fu__name">{uploaded?.originalname ?? current}</span>
          <IconButton size="small" onClick={clear} disabled={disabled} aria-label="O‘chirish">
            <CloseOutlined fontSize="small" />
          </IconButton>
        </div>
        {error && <span className="fu__error">{error}</span>}
      </div>
    )
  }

  return (
    <div className="fu">
      {label && <span className="fu__label">{label}</span>}

      <div
        className={`fu__drop${dragging ? ' fu__drop--over' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          const file = e.dataTransfer.files?.[0]
          if (file && !disabled) handleFile(file)
        }}
      >
        <input
          ref={inputRef}
          type="file"
          hidden
          accept={acceptAttr(accept)}
          disabled={disabled || uploading}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFile(file)
          }}
        />

        {uploading ? (
          <span className="fu__uploading">
            <CircularProgress size={20} />
            Yuklanmoqda…
          </span>
        ) : (
          <>
            <CloudUploadOutlined className="fu__icon" />
            <span className="fu__text">
              Faylni shu yerga tashlang yoki
              <Button
                size="small"
                onClick={() => inputRef.current?.click()}
                disabled={disabled}
                sx={{ textTransform: 'none', minWidth: 0, px: '4px' }}
              >
                tanlang
              </Button>
            </span>
            <span className="fu__hint">
              {hint ??
                (accept === 'image'
                  ? 'PNG, JPG, SVG'
                  : accept === 'video'
                    ? '.mp4, .mov yoki .webm'
                    : 'Rasm, PDF, ZIP, DOC')}{' '}
              · maks {limitMb} MB
            </span>
          </>
        )}
      </div>

      {error && <span className="fu__error">{error}</span>}
    </div>
  )
}
