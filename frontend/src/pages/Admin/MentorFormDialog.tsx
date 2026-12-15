import { useEffect, useState, type ReactNode } from 'react'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'
import FacebookOutlined from '@mui/icons-material/FacebookOutlined'
import TelegramOutlined from '@mui/icons-material/Telegram'
import LinkedIn from '@mui/icons-material/LinkedIn'
import Instagram from '@mui/icons-material/Instagram'
import GitHub from '@mui/icons-material/GitHub'
import LanguageOutlined from '@mui/icons-material/LanguageOutlined'
import { AdminButton, AdminDialog, Field } from './adminUi'
import { apiErrorMessage, teachersApi, type Teacher, type TeacherPayload } from '../../api'

type Errors = Partial<Record<'fullname' | 'contact' | 'password', string>>

const REQUIRED = 'To’liq kiritilmadi'

const EMPTY: TeacherPayload = {
  fullname: '',
  contact: '+998',
  password: '',
  experience: '',
  profession: '',
  website: '',
  bio: '',
  facebook: '',
  telegram: '',
  linkedin: '',
  instagram: '',
  github: '',
  portfolio: '',
}

/** Ijtimoiy tarmoq maydoni — o'ng chekkasida tarmoq ikonkasi turadi. */
function SocialField({
  label,
  placeholder,
  icon,
  value,
  onChange,
}: {
  label: string
  placeholder: string
  icon: ReactNode
  value: string
  onChange: (v: string) => void
}) {
  return (
    <Field label={label}>
      <input placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      <span className="admin-field__adorn" aria-hidden>
        {icon}
      </span>
    </Field>
  )
}

/**
 * Dizayndagi mentor «Qo'shish» / «Tahrirlash» oynasi (Mentors.png).
 * Yuqorida asosiy maydonlar, pastda ikki ustun: qisqacha ma'lumot va
 * ijtimoiy tarmoqlar.
 */
export default function MentorFormDialog({
  open,
  mentor,
  onClose,
  onSaved,
}: {
  open: boolean
  /** Berilsa — tahrirlash, aks holda yangi mentor qo'shiladi. */
  mentor?: Teacher | null
  onClose: () => void
  onSaved: (message: string) => void
}) {
  const [form, setForm] = useState<TeacherPayload>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [saving, setSaving] = useState(false)

  const isEdit = Boolean(mentor)

  useEffect(() => {
    if (!open) return
    setForm(
      mentor
        ? {
            fullname: mentor.fullname,
            contact: mentor.contact ?? '+998',
            // Tahrirlashda parol bo'sh qoladi — kiritilsagina almashtiriladi.
            password: '',
            experience: mentor.experience ?? '',
            profession: mentor.profession ?? '',
            website: mentor.website ?? '',
            bio: mentor.bio ?? '',
            facebook: mentor.facebook ?? '',
            telegram: mentor.telegram ?? '',
            linkedin: mentor.linkedin ?? '',
            instagram: mentor.instagram ?? '',
            github: mentor.github ?? '',
            portfolio: mentor.portfolio ?? '',
          }
        : EMPTY,
    )
    setErrors({})
    setError('')
    setShowPassword(false)
  }, [open, mentor])

  const set = (k: keyof TeacherPayload) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (k in errors) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const handleSave = async () => {
    const next: Errors = {}
    if (!form.fullname.trim()) next.fullname = REQUIRED
    if (!/^\+998\d{9}$/.test(form.contact.replace(/\s/g, '')))
      next.contact = 'Format: +998 XX XXX XX XX'
    // Yangi mentorga parol shart, tahrirlashda ixtiyoriy.
    if (!isEdit && (form.password ?? '').length < 6) next.password = 'Kamida 6 ta belgi'
    if (isEdit && form.password && form.password.length < 6) next.password = 'Kamida 6 ta belgi'

    setErrors(next)
    if (Object.keys(next).length) return

    setSaving(true)
    setError('')
    try {
      const body: TeacherPayload = { ...form, contact: form.contact.replace(/\s/g, '') }
      if (isEdit && !body.password) delete body.password

      if (mentor) {
        await teachersApi.update(mentor.id, body)
        onSaved('Muvaffaqiyatli saqlandi')
      } else {
        await teachersApi.create(body)
        onSaved('Muvaffaqiyatli qo’shildi')
      }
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
      title={isEdit ? 'Tahrirlash' : 'Qo’shish'}
      maxWidth="md"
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

      <Field label="Telefon raqami" error={errors.contact}>
        <input
          placeholder="+998"
          value={form.contact}
          onChange={(e) => set('contact')(e.target.value)}
        />
      </Field>

      <Field
        label="Parol"
        error={errors.password}
        hint={isEdit ? 'Bo’sh qoldirilsa parol o’zgarmaydi' : undefined}
      >
        <input
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••"
          value={form.password ?? ''}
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

      <div className="admin-formgrid">
        <section>
          <h3 className="admin-formgrid__title">Mentor haqida qisqacha ma’lumot</h3>

          <Field label="Tajriba">
            <input
              placeholder="Masalan: 3 yil"
              value={form.experience ?? ''}
              onChange={(e) => set('experience')(e.target.value)}
            />
          </Field>

          <Field label="Kasb">
            <input
              placeholder="Kiriting"
              value={form.profession ?? ''}
              onChange={(e) => set('profession')(e.target.value)}
            />
          </Field>

          <Field label="Sayt">
            <input
              placeholder="http://"
              value={form.website ?? ''}
              onChange={(e) => set('website')(e.target.value)}
            />
            <span className="admin-field__adorn" aria-hidden>
              <LanguageOutlined />
            </span>
          </Field>

          <Field label="Qisqacha" textarea>
            <textarea
              rows={5}
              placeholder="Kiriting"
              value={form.bio ?? ''}
              onChange={(e) => set('bio')(e.target.value)}
            />
          </Field>
        </section>

        <section>
          <h3 className="admin-formgrid__title">Ijtimoiy tarmoqlar</h3>

          <SocialField
            label="Facebook"
            placeholder="Facebook.com"
            icon={<FacebookOutlined />}
            value={form.facebook ?? ''}
            onChange={set('facebook')}
          />
          <SocialField
            label="Telegram"
            placeholder="Telegram.me"
            icon={<TelegramOutlined />}
            value={form.telegram ?? ''}
            onChange={set('telegram')}
          />
          <SocialField
            label="LinkedIn"
            placeholder="LinkedIn"
            icon={<LinkedIn />}
            value={form.linkedin ?? ''}
            onChange={set('linkedin')}
          />
          <SocialField
            label="Instagram"
            placeholder="Instagram.com"
            icon={<Instagram />}
            value={form.instagram ?? ''}
            onChange={set('instagram')}
          />
          <SocialField
            label="GitHub"
            placeholder="GitHub.com"
            icon={<GitHub />}
            value={form.github ?? ''}
            onChange={set('github')}
          />
          <SocialField
            label="Portfolio"
            placeholder="Portfolio havolasi"
            icon={<LanguageOutlined />}
            value={form.portfolio ?? ''}
            onChange={set('portfolio')}
          />
        </section>
      </div>

      {error && <p className="admin-dialog__error">{error}</p>}
    </AdminDialog>
  )
}
