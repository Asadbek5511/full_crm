import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '@mui/material/Button'
import InputAdornment from '@mui/material/InputAdornment'
import { AuthField } from './AuthField'
import { authButtonSx } from './authStyles'

const RESEND_SECONDS = 60

/** 6 xonali kodni "000-000" ko‘rinishida formatlaydi. */
function formatCode(raw: string) {
  const digits = raw.replace(/\D/g, '').slice(0, 6)
  return digits.length > 3 ? `${digits.slice(0, 3)}-${digits.slice(3)}` : digits
}

function formatTime(seconds: number) {
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

export default function VerifyCodePage() {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [left, setLeft] = useState(RESEND_SECONDS)

  useEffect(() => {
    if (left <= 0) return
    const id = setInterval(() => setLeft((v) => v - 1), 1000)
    return () => clearInterval(id)
  }, [left])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    navigate('/reset-password')
  }

  return (
    <form className="auth__form" onSubmit={handleSubmit}>
      <h1 className="auth__title">Tasdiqlash kodi</h1>

      <div className="auth__fields">
        <AuthField
          label="Kodni kiriting"
          placeholder="000-000"
          required
          value={code}
          onChange={(e) => setCode(formatCode(e.target.value))}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment className="auth__timer" position="start">
                  {formatTime(left)}
                </InputAdornment>
              ),
            },
            htmlInput: { inputMode: 'numeric', autoComplete: 'one-time-code' },
          }}
        />

        <Button
          type="submit"
          variant="contained"
          fullWidth
          sx={authButtonSx}
          disabled={code.replace(/\D/g, '').length < 6}
        >
          Tasdiqlash
        </Button>
      </div>

      {left === 0 && (
        <p className="auth__resend">
          <button type="button" onClick={() => setLeft(RESEND_SECONDS)}>
            Kodni qayta yuborish
          </button>
        </p>
      )}
    </form>
  )
}
