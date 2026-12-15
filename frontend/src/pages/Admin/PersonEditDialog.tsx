import { useEffect, useState } from 'react'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import { AdminButton, AdminDialog, Field, formatRole } from './adminUi'
import { apiErrorMessage, type User } from '../../api'

export type PersonEditPayload = {
  fullname: string
  email: string
  contact: string
  address: string
}

type Errors = Partial<Record<keyof PersonEditPayload, string>>

const REQUIRED = 'To’liq kiritilmadi'

/** «Tahrirlash» oynasi — administrator / mentor / assistent uchun umumiy. */
export default function PersonEditDialog({
  person,
  roleFallback,
  onUpdate,
  onClose,
  onSaved,
}: {
  person: User | null
  roleFallback: string
  onUpdate: (id: number | string, body: PersonEditPayload) => Promise<unknown>
  onClose: () => void
  onSaved: () => void
}) {
  const [form, setForm] = useState<PersonEditPayload>({
    fullname: '',
    email: '',
    contact: '',
    address: '',
  })
  const [errors, setErrors] = useState<Errors>({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (person) {
      setForm({
        fullname: person.fullname,
        email: person.email ?? '',
        contact: person.contact ?? '',
        address: person.address ?? '',
      })
      setErrors({})
      setError('')
    }
  }, [person])

  const set = (k: keyof PersonEditPayload) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }))
    setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const handleSave = async () => {
    if (!person) return

    const next: Errors = {}
    if (!form.fullname.trim()) next.fullname = REQUIRED
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Email noto’g’ri'
    if (!/^\+998\d{9}$/.test(form.contact.replace(/\s/g, '')))
      next.contact = 'Format: +998 XX XXX XX XX'
    if (!form.address.trim()) next.address = REQUIRED

    setErrors(next)
    if (Object.keys(next).length) return

    setSaving(true)
    setError('')
    try {
      await onUpdate(person.id, {
        ...form,
        fullname: form.fullname.trim(),
        contact: form.contact.replace(/\s/g, ''),
        address: form.address.trim(),
      })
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
      open={Boolean(person)}
      onClose={onClose}
      title="Tahrirlash"
      maxWidth="xs"
      footer={
        <AdminButton onClick={handleSave} loading={saving} startIcon={<CheckOutlined />}>
          Saqlash
        </AdminButton>
      }
    >
      <Field label="F.I.SH" error={errors.fullname}>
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
          placeholder="+998 99 999 99 99"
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

      {/* Rolni admin panelidan o'zgartirib bo'lmaydi — faqat ko'rsatiladi. */}
      <Field label="Rol">
        <input value={formatRole(person?.role, roleFallback)} readOnly />
      </Field>

      {error && <p className="admin-dialog__error">{error}</p>}
    </AdminDialog>
  )
}
