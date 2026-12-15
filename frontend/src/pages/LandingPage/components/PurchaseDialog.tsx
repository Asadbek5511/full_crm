import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react'
import Dialog from '@mui/material/Dialog'
import { useNavigate } from 'react-router-dom'
import { authApi, apiErrorMessage, purchaseApi, type PaymentMethod } from '../../../api'
import { useAuth } from '../../../auth/useAuth'
import cardIcon from '../../../assets/landing/pay-card.svg'
import paymeIcon from '../../../assets/landing/pay-payme.svg'

/**
 * Dizayndagi kurs sotib olish oqimi (Landing.png, 4-ustun):
 * telefon → SMS kodi → (yangi bo'lsa) ism-familiya → to'lov turi →
 * karta ma'lumotlari → «Tabriklaymiz».
 *
 * Ro'yxatdan o'tgan foydalanuvchi darrov to'lov turini tanlashdan boshlaydi.
 */
type Step = 'phone' | 'otp' | 'profile' | 'method' | 'card' | 'done'

/** Backend 6 xonali kod yuboradi. */
const OTP_LENGTH = 6
/**
 * Kodni qayta yuborish uchun kutish vaqti. Backend kodni Redis'da 120 soniya
 * saqlaydi va shu muddat ichida ikkinchi kod yuborishni rad etadi
 * («Code already sent to user!»), shuning uchun hisob ham 120 soniya.
 */
const RESEND_SECONDS = 120

const onlyDigits = (v: string) => v.replace(/\D/g, '')

/** «+998 91 791 11 22» ko'rinishida yozadi. */
function formatPhone(raw: string) {
  const d = onlyDigits(raw).replace(/^998/, '').slice(0, 9)
  const parts = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean)
  return `+998${parts.length ? ' ' + parts.join(' ') : ''}`
}

const phoneToApi = (raw: string) => `+${onlyDigits(raw).replace(/^998/, '998').slice(0, 12)}`
const isPhoneValid = (raw: string) => /^\+998\d{9}$/.test(phoneToApi(raw))

const isCardValid = (raw: string) => onlyDigits(raw).length === 16

/** «MM/YY» — oy 01..12 bo'lishi va muddati o'tmagan bo'lishi kerak. */
function isExpiryValid(raw: string) {
  const parts = /^(\d{2})\/(\d{2})$/.exec(raw)
  if (!parts) return false

  const month = Number(parts[1])
  if (month < 1 || month > 12) return false

  // Karta ko'rsatilgan oyning oxirigacha amal qiladi.
  return new Date(2000 + Number(parts[2]), month, 1) > new Date()
}

function CodeInput({
  value,
  onChange,
  length = OTP_LENGTH,
}: {
  value: string
  onChange: (v: string) => void
  length?: number
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([])

  const setAt = (i: number, digit: string) => {
    const next = (value.padEnd(length, ' ').slice(0, i) + digit + value.slice(i + 1))
      .replace(/ /g, '')
      .slice(0, length)
    onChange(next)
    if (digit) refs.current[i + 1]?.focus()
  }

  const handleKeyDown = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !value[i]) refs.current[i - 1]?.focus()
  }

  // Kodni SMS'dan to'liq nusxalab qo'yish ham ishlashi kerak.
  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = onlyDigits(e.clipboardData.getData('text')).slice(0, length)
    if (!pasted) return
    onChange(pasted)
    refs.current[Math.min(pasted.length, length - 1)]?.focus()
  }

  return (
    <div className="pd-code">
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          inputMode="numeric"
          maxLength={1}
          value={value[i] ?? ''}
          placeholder="0"
          aria-label={`${i + 1}-raqam`}
          onChange={(e) => setAt(i, onlyDigits(e.target.value).slice(-1))}
          onKeyDown={handleKeyDown(i)}
          onPaste={handlePaste}
        />
      ))}
    </div>
  )
}

export default function PurchaseDialog({
  open,
  courseId,
  dark,
  onClose,
}: {
  open: boolean
  courseId: number | string
  dark?: boolean
  onClose: () => void
}) {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()

  const isStudent = user?.role === 'STUDENT'
  const [step, setStep] = useState<Step>('phone')
  const [phone, setPhone] = useState('+998')
  const [otp, setOtp] = useState('')
  const [firstname, setFirstname] = useState('')
  const [lastname, setLastname] = useState('')
  const [method, setMethod] = useState<'UZCARD' | 'PAYME'>('UZCARD')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cardOtp, setCardOtp] = useState('')
  const [paymentId, setPaymentId] = useState<number | null>(null)
  /** Tasdiqlash kodi so'ralganmi — hisob va kod maydoni shundan keyin ochiladi. */
  const [codeSent, setCodeSent] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const cardOtpRef = useRef<HTMLInputElement>(null)

  // Har ochilganda oqim boshidan boshlanadi; kirgan o'quvchi to'lovdan boshlaydi.
  useEffect(() => {
    if (!open) return
    setStep(isStudent ? 'method' : 'phone')
    setOtp('')
    setFirstname('')
    setLastname('')
    setCardNumber('')
    setExpiry('')
    setCardOtp('')
    setPaymentId(null)
    setCodeSent(false)
    setSeconds(0)
    setError('')
    setBusy(false)
  }, [open, isStudent])

  // Kod yuborilgach kursor darrov kod maydoniga tushadi.
  useEffect(() => {
    if (codeSent) cardOtpRef.current?.focus()
  }, [codeSent])

  useEffect(() => {
    if (seconds <= 0) return
    const timer = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer)
  }, [seconds])

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await fn()
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const sendCode = () =>
    run(async () => {
      if (!isPhoneValid(phone)) throw new Error('Telefon raqamini to‘liq kiriting')
      await authApi.otpSend(phoneToApi(phone))
      setOtp('')
      setSeconds(RESEND_SECONDS)
      setStep('otp')
    })

  const verifyCode = () =>
    run(async () => {
      if (otp.length < 4) throw new Error('Tasdiqlash kodini kiriting')
      const res = await authApi.otpVerify(phoneToApi(phone), otp)
      if (res.needs_profile) {
        setStep('profile')
        return
      }
      signIn({ accessToken: res.accessToken, refreshToken: res.refreshToken, user: res.user })
      setStep('method')
    })

  const completeProfile = () =>
    run(async () => {
      if (!firstname.trim() || !lastname.trim()) throw new Error('Ism va familiyangizni kiriting')
      const res = await authApi.otpComplete({
        contact: phoneToApi(phone),
        firstname: firstname.trim(),
        lastname: lastname.trim(),
      })
      signIn({ accessToken: res.accessToken, refreshToken: res.refreshToken, user: res.user })
      setStep('method')
    })

  const startPayment = () =>
    run(async () => {
      // Payme o'z sahifasida to'lanadi — foydalanuvchi o'sha yerga o'tadi.
      if (method === 'PAYME') {
        const payment = await purchaseApi.initiate(courseId, method as PaymentMethod)
        setPaymentId(payment.id)

        if (!payment.payment_url) throw new Error('To‘lov havolasi olinmadi')
        window.location.href = payment.payment_url
        return
      }

      // Karta uchun bu yerda hech narsa yuborilmaydi: SMS kodi karta ma'lumotlari
      // to'ldirilgach so'raladi, aks holda kod va hisob bekorga sarflanadi.
      setCardOtp('')
      setCodeSent(false)
      setSeconds(0)
      setStep('card')
    })

  const cardReady = isCardValid(cardNumber) && isExpiryValid(expiry)

  /** Karta ma'lumotlari to'g'ri bo'lsagina kod yuboriladi va hisob boshlanadi. */
  const sendCardCode = () =>
    run(async () => {
      if (!isCardValid(cardNumber)) throw new Error('Karta raqamini to‘liq kiriting')
      if (!isExpiryValid(expiry)) throw new Error('Amal qilish muddatini to‘g‘ri kiriting: MM/YY')

      const payment = await purchaseApi.initiate(courseId, 'UZCARD')
      setPaymentId(payment.id)
      setCardOtp('')
      setCodeSent(true)
      setSeconds(RESEND_SECONDS)
    })

  const confirmPayment = () =>
    run(async () => {
      if (!codeSent || !paymentId) throw new Error('Avval tasdiqlash kodini oling')
      if (!cardReady) throw new Error('Karta ma’lumotlarini to‘liq kiriting')
      if (cardOtp.length < 4) throw new Error('Tasdiqlash kodini kiriting')

      await purchaseApi.confirm(paymentId, cardOtp)
      setStep('done')
    })

  const timer = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      className={`pd${dark ? ' lp--dark' : ''}`}
      maxWidth={false}
      slotProps={{ paper: { className: 'pd__paper' } }}
    >
      {step === 'phone' && (
        <div className="pd__body">
          <h2 className="pd__title">Ro’yxatdan o’tish / Kirish</h2>
          <p className="pd__hint">Telefon raqamingizni kiriting yoki gmail orqali davom ettiring</p>
          <div className="pd__row">
            <input
              className="pd__input"
              autoFocus
              inputMode="tel"
              placeholder="Tel.raqamingiz"
              value={phone}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              onKeyDown={(e) => e.key === 'Enter' && !busy && sendCode()}
            />
            <button
              type="button"
              className="pd__arrow"
              aria-label="Davom etish"
              disabled={busy}
              onClick={sendCode}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
                <path
                  d="M5 12h13M13 6l6 6-6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          {error && <p className="pd__error">{error}</p>}
        </div>
      )}

      {step === 'otp' && (
        <div className="pd__body">
          <h2 className="pd__title">Tasdiqlash kodi</h2>
          <p className="pd__hint">
            <strong>{phone}</strong> raqamiga yuborildi
          </p>
          <CodeInput value={otp} onChange={setOtp} />
          {seconds > 0 ? (
            <p className="pd__timer">Qayta yuborish: {timer}</p>
          ) : (
            <button type="button" className="pd__link" disabled={busy} onClick={sendCode}>
              Kodni qayta yuborish
            </button>
          )}
          {error && <p className="pd__error">{error}</p>}
          <button type="button" className="pd__primary" disabled={busy} onClick={verifyCode}>
            Davom etish
          </button>
        </div>
      )}

      {step === 'profile' && (
        <div className="pd__body">
          <h2 className="pd__title">Shaxsiy ma’lumotlar</h2>
          <p className="pd__hint">Ism va familiyangizni kiriting</p>
          <input
            className="pd__input pd__input--block"
            autoFocus
            placeholder="Ismingiz"
            value={firstname}
            onChange={(e) => setFirstname(e.target.value)}
          />
          <input
            className="pd__input pd__input--block"
            placeholder="Familiyangiz"
            value={lastname}
            onChange={(e) => setLastname(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !busy && completeProfile()}
          />
          {error && <p className="pd__error">{error}</p>}
          <button type="button" className="pd__primary" disabled={busy} onClick={completeProfile}>
            Davom etish
          </button>
        </div>
      )}

      {step === 'method' && (
        <div className="pd__body">
          <h2 className="pd__title">To’lov turini tanlang</h2>
          <div className="pd__methods">
            {(
              [
                { value: 'UZCARD', label: 'To’lov kartasi', icon: cardIcon },
                { value: 'PAYME', label: 'Payme', icon: paymeIcon },
              ] as const
            ).map((m) => (
              <button
                key={m.value}
                type="button"
                className={`pd__method${method === m.value ? ' is-active' : ''}`}
                onClick={() => setMethod(m.value)}
              >
                <img src={m.icon} alt="" />
                <span className="pd__method__foot">
                  {m.label}
                  <span className="pd__radio" aria-hidden />
                </span>
              </button>
            ))}
          </div>
          {error && <p className="pd__error">{error}</p>}
          <button type="button" className="pd__primary" disabled={busy} onClick={startPayment}>
            Davom etish
          </button>
        </div>
      )}

      {step === 'card' && (
        <div className="pd__body">
          <h2 className="pd__title">To’lov turini tanlang</h2>
          <div className="pd__method pd__method--single is-active">
            <img src={cardIcon} alt="" />
            <span className="pd__method__foot">
              To’lov kartasi
              <span className="pd__radio" aria-hidden />
            </span>
          </div>

          {/* Karta ma'lumotlari serverga yuborilmaydi (backend to'lovni faqat SMS
              kodi bilan tasdiqlaydi), lekin kod aynan shular to'ldirilgach so'raladi. */}
          <label className="pd__label">Karta raqami</label>
          <input
            className="pd__input pd__input--block"
            autoFocus
            inputMode="numeric"
            placeholder="0000 0000 0000 0000"
            value={cardNumber}
            onChange={(e) =>
              setCardNumber(
                onlyDigits(e.target.value)
                  .slice(0, 16)
                  .replace(/(\d{4})(?=\d)/g, '$1 '),
              )
            }
          />

          <label className="pd__label">Amal qilish muddati</label>
          <input
            className="pd__input pd__input--block"
            inputMode="numeric"
            placeholder="MM/YY"
            value={expiry}
            onChange={(e) => {
              const d = onlyDigits(e.target.value).slice(0, 4)
              setExpiry(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d)
            }}
            onKeyDown={(e) => e.key === 'Enter' && !busy && cardReady && sendCardCode()}
          />

          <label className="pd__label">Tasdiqlash kodini kiriting</label>
          <div className="pd__row">
            <input
              ref={cardOtpRef}
              className="pd__input"
              inputMode="numeric"
              placeholder="Kod"
              value={cardOtp}
              disabled={!codeSent}
              onChange={(e) => setCardOtp(onlyDigits(e.target.value).slice(0, OTP_LENGTH))}
              onKeyDown={(e) => e.key === 'Enter' && !busy && cardOtp && confirmPayment()}
            />
            <button
              type="button"
              className="pd__refresh"
              aria-label="Kodni qayta yuborish"
              disabled={busy || !codeSent || seconds > 0}
              onClick={sendCardCode}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
                <path
                  d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          {/* Hisob faqat kod yuborilgandan keyin ketadi. */}
          {codeSent ? (
            seconds > 0 ? (
              <p className="pd__timer">Qayta yuborish: {timer}</p>
            ) : (
              <p className="pd__timer">Kod kelmadimi? Yashil tugma orqali qayta yuboring</p>
            )
          ) : (
            <p className="pd__timer">Karta ma’lumotlarini kiriting — kod shundan keyin yuboriladi</p>
          )}

          {error && <p className="pd__error">{error}</p>}

          {codeSent ? (
            <button
              type="button"
              className="pd__primary"
              disabled={busy || cardOtp.length < 4}
              onClick={confirmPayment}
            >
              Davom etish
            </button>
          ) : (
            <button
              type="button"
              className="pd__primary"
              disabled={busy || !cardReady}
              onClick={sendCardCode}
            >
              Kodni yuborish
            </button>
          )}
        </div>
      )}

      {step === 'done' && (
        <div className="pd__body pd__body--center">
          <span className="pd__check" aria-hidden>
            <svg viewBox="0 0 24 24" width="26" height="26">
              <path
                d="M5 12.5l4.5 4.5L19 7.5"
                fill="none"
                stroke="#fff"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <h2 className="pd__title">Tabriklaymiz</h2>
          <p className="pd__hint">
            To’lov amalga oshirildi. Sotib olingan kursni ko’rish uchun shaxsiy kabinetingizga
            kiring
          </p>
          <button
            type="button"
            className="pd__primary"
            onClick={() => {
              onClose()
              navigate('/student/my-courses')
            }}
          >
            Shaxsiy kabinetga kirish
          </button>
        </div>
      )}
    </Dialog>
  )
}
