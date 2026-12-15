import { useEffect, useState } from 'react'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'
import { AdminButton, AdminDialog, Field } from './adminUi'
import { apiErrorMessage } from '../../api'

export type PersonPayload = {
  fullname: string
  email: string
  contact: string
  address: string
  password: string
}

type Errors = Partial<Record<keyof PersonPayload, string>>

const REQUIRED = 'To’liq kiritilmadi'

/** Dizayndagi «Qo'shish» oynasi — administrator / mentor / assistent / o'quvchi. */
export default function PersonFormDialog({
  open,
  title = 'Qo’shish',
  onClose,
  onCreate,
  onCreated,
}: {
  open: boolean
  title?: string
  onClose: () => void
  onCreate: (body: PersonPayload) => Promise<unknown>
  onCreated: () => void
}) {
  const [form, setForm] = useState<PersonPayload>({
    fullname: '',
    email: '',
    contact: '+998',
    address: '',
    password: '',
  })
  const [errors, setErrors] = useState<Errors>({})
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setForm({ fullname: '', email: '', contact: '+998', address: '', password: '' })
      setErrors({})
      setError('')
      setShowPassword(false)
    }
  }, [open])

  const set = (k: keyof PersonPayload) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }))
    setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const handleSave = async () => {
    const next: Errors = {}
    if (!form.fullname.trim()) next.fullname = REQUIRED
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Email noto’g’ri'
    if (!/^\+998\d{9}$/.test(form.contact.replace(/\s/g, '')))
      next.contact = 'Format: +998 XX XXX XX XX'
    if (!form.address.trim()) next.address = REQUIRED
    if (form.password.length < 6) next.password = 'Kamida 6 ta belgi'

    setErrors(next)
    if (Object.keys(next).length) return

    setSaving(true)
    setError('')
    try {
      await onCreate({ ...form, contact: form.contact.replace(/\s/g, '') })
      onCreated()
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
      title={title}
      maxWidth="xs"
      footer={
        <AdminButton onClick={handleSave} loading={saving} startIcon={<CheckOutlined />}>
          Saqlash
        </AdminButton>
      }
    >
      <Field label="F.I.Sh" error={errors.fullname}>
        <input
          placeholder="Kiriting"
          value={form.fullname}
          onChange={(e) => set('fullname')(e.target.value)}
        />
      </Field>

      <Field label="Email" error={errors.email}>
        <input
          placeholder="example@gmail.com"
          value={form.email}
          onChange={(e) => set('email')(e.target.value)}
        />
      </Field>

      <Field label="Telefon raqami" error={errors.contact}>
        <input
          placeholder="+998"
          value={form.contact}
          onChange={(e) => set('contact')(e.target.value)}
        />
      </Field>

      <Field label="Manzil" error={errors.address}>
        <input
          placeholder="Toshkent"
          value={form.address}
          onChange={(e) => set('address')(e.target.value)}
        />
      </Field>

      <Field label="Parol" error={errors.password}>
        <input
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••"
          value={form.password}
          onChange={(e) => set('password')(e.target.value)}
        />
        <button
          type="button"
          className="admin-field__eye"
          aria-label={showPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
          onClick={() => setShowPassword((v) => !v)}
        >
          {showPassword ? (
            <VisibilityOffOutlined sx={{ fontSize: 19 }} />
          ) : (
            <VisibilityOutlined sx={{ fontSize: 19 }} />
          )}
        </button>
      </Field>

      {error && <p className="admin-dialog__error">{error}</p>}
    </AdminDialog>
  )
}
