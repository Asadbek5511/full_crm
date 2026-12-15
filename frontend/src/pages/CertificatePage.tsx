import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import TextField from '@mui/material/TextField'
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined'
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined'
import { apiErrorMessage, certificatesApi, type CertificateCheck } from '../api'

/**
 * Sertifikatni raqami bo'yicha ochiq tekshirish. Havolada raqam berilgan
 * bo'lsa (`/certificate/ITL-2026-0001`) darrov tekshiriladi, aks holda
 * foydalanuvchi qo'lda kiritadi.
 */
export default function CertificatePage() {
  const { id } = useParams()
  const [number, setNumber] = useState(id ?? '')
  const [result, setResult] = useState<CertificateCheck | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const check = async (value: string) => {
    const code = value.trim()
    if (!code) return

    setLoading(true)
    setError('')
    setResult(null)
    try {
      setResult(await certificatesApi.verify(code))
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void check(number)
  }

  // Havolada raqam kelgan bo'lsa (QR-kod) — bir marta avtomatik tekshiramiz.
  const checkedRef = useRef(false)
  useEffect(() => {
    if (id && !checkedRef.current) {
      checkedRef.current = true
      void check(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  return (
    <section className="page-card">
      <h1>Sertifikatni tekshirish</h1>
      <p>Sertifikat raqamini kiriting — masalan, CERT-2026-1234.</p>

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', gap: 12, margin: '20px 0', maxWidth: 480 }}
      >
        <TextField
          size="small"
          fullWidth
          label="Sertifikat raqami"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
        />
        <Button type="submit" variant="contained" disabled={loading || !number.trim()}>
          Tekshirish
        </Button>
      </form>

      {loading && <CircularProgress size={26} />}

      {error && (
        <p style={{ color: '#d92d20', display: 'flex', alignItems: 'center', gap: 8 }}>
          <ErrorOutlineOutlined fontSize="small" /> {error}
        </p>
      )}

      {result && !result.valid && (
        <p style={{ color: '#d92d20', display: 'flex', alignItems: 'center', gap: 8 }}>
          <ErrorOutlineOutlined fontSize="small" />
          Bunday raqamli sertifikat topilmadi.
        </p>
      )}

      {result?.valid && result.certificate && (
        <div
          style={{
            border: '1px solid #d0d5dd',
            borderRadius: 12,
            padding: 20,
            maxWidth: 480,
          }}
        >
          <p
            style={{
              color: '#12b76a',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontWeight: 600,
              marginTop: 0,
            }}
          >
            <CheckCircleOutlined fontSize="small" /> Sertifikat haqiqiy
          </p>
          <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 16px', margin: 0 }}>
            <dt style={{ color: '#667085' }}>Raqami</dt>
            <dd style={{ margin: 0 }}>{result.certificate.number}</dd>

            <dt style={{ color: '#667085' }}>Egasi</dt>
            <dd style={{ margin: 0 }}>{result.certificate.student.fullname}</dd>

            <dt style={{ color: '#667085' }}>Kurs</dt>
            <dd style={{ margin: 0 }}>{result.certificate.course.name}</dd>

            <dt style={{ color: '#667085' }}>Berilgan sana</dt>
            <dd style={{ margin: 0 }}>
              {new Date(result.certificate.issued_at).toLocaleDateString('ru-RU')}
            </dd>
          </dl>
        </div>
      )}
    </section>
  )
}
