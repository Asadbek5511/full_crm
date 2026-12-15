import { useCallback, useEffect, useRef, useState } from 'react'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import PhotoCameraOutlined from '@mui/icons-material/PhotoCameraOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'
import { AdminButton, DataState, Field, useResultDialog } from './adminUi'
import { useAuth } from '../../auth/useAuth'
import { readSession, writeSession } from '../../api/client'
import {
  adminSelfApi,
  apiErrorMessage,
  fileUrl,
  uploadApi,
  type AdminProfile,
} from '../../api'
import { useApi } from '../../api/useApi'

const tabs = ['Shaxsiy ma’lumotlar', 'Xavfsizlik']

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

function PersonalTab({
  profile,
  onSaved,
}: {
  profile: AdminProfile
  onSaved: (updated: AdminProfile) => void
}) {
  const [fullname, setFullname] = useState(profile.fullname)
  const [address, setAddress] = useState(profile.address ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setFullname(profile.fullname)
    setAddress(profile.address ?? '')
  }, [profile])

  const photo = fileUrl(profile.photo)

  const uploadPhoto = async (file: File) => {
    setUploading(true)
    setError('')
    try {
      const uploaded = await uploadApi.image(file)
      onSaved(await adminSelfApi.updateProfile({ photo: uploaded.filename }))
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const removePhoto = async () => {
    setError('')
    try {
      onSaved(await adminSelfApi.updateProfile({ photo: '' }))
    } catch (err) {
      setError(apiErrorMessage(err))
    }
  }

  const save = async () => {
    if (!fullname.trim()) {
      setError('To’liq kiritilmadi')
      return
    }

    setSaving(true)
    setError('')
    try {
      onSaved(await adminSelfApi.updateProfile({
        fullname: fullname.trim(),
        address: address.trim(),
      }))
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 6 }}>
        <span className="admin-profile-card__avatar" style={{ width: 64, height: 64, fontSize: 20 }}>
          {photo ? <img src={photo} alt="" /> : initials(profile.fullname || 'IX')}
        </span>
        <AdminButton
          variant="soft"
          size="sm"
          onClick={() => fileRef.current?.click()}
          loading={uploading}
          startIcon={<PhotoCameraOutlined sx={{ fontSize: 18 }} />}
        >
          Rasm yuklash
        </AdminButton>
        {photo && (
          <AdminButton variant="soft" size="sm" onClick={removePhoto}>
            O’chirish
          </AdminButton>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void uploadPhoto(file)
          }}
        />
      </div>

      <Field label="To’liq ism" error={error}>
        <input
          placeholder="Istamov Xurshid"
          value={fullname}
          onChange={(e) => {
            setFullname(e.target.value)
            setError('')
          }}
        />
      </Field>
      <Field label="Manzil">
        <input
          placeholder="Toshkent, Yunusobod"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </Field>
      {/* Telefon va email hisobga bog'langan — ularni o'zgartirib bo'lmaydi. */}
      <Field label="Telefon">
        <input value={profile.contact} readOnly disabled />
      </Field>
      <Field label="Email">
        <input value={profile.email} readOnly disabled />
      </Field>

      <div>
        <AdminButton onClick={save} loading={saving} startIcon={<CheckOutlined />}>
          Saqlash
        </AdminButton>
      </div>
    </>
  )
}

function PasswordField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  const [shown, setShown] = useState(false)
  return (
    <Field label={label}>
      <input
        type={shown ? 'text' : 'password'}
        placeholder="••••••"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        className="admin-field__eye"
        aria-label={shown ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
        onClick={() => setShown((v) => !v)}
      >
        {shown ? (
          <VisibilityOffOutlined sx={{ fontSize: 19 }} />
        ) : (
          <VisibilityOutlined sx={{ fontSize: 19 }} />
        )}
      </button>
    </Field>
  )
}

function SecurityTab({ onSaved }: { onSaved: () => void }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [repeat, setRepeat] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const save = async () => {
    if (!current || !next) return setError('To’liq kiritilmadi')
    if (next !== repeat) return setError('Parollar mos kelmadi')
    if (next.length < 6) return setError('Yangi parol kamida 6 ta belgi bo’lsin')

    setSaving(true)
    setError('')
    try {
      await adminSelfApi.changePassword({ currentPassword: current, newPassword: next })
      setCurrent('')
      setNext('')
      setRepeat('')
      onSaved()
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PasswordField label="Joriy parol" value={current} onChange={setCurrent} />
      <PasswordField label="Yangi parol" value={next} onChange={setNext} />
      <PasswordField label="Yangi parolni tasdiqlang" value={repeat} onChange={setRepeat} />
      {error && <p className="admin-dialog__error">{error}</p>}
      <div>
        <AdminButton onClick={save} loading={saving} startIcon={<CheckOutlined />}>
          Parolni yangilash
        </AdminButton>
      </div>
    </>
  )
}

export default function ProfileAdminPage() {
  const [tab, setTab] = useState(0)
  const result = useResultDialog()
  const { signIn } = useAuth()

  const profile = useApi<AdminProfile>(useCallback(() => adminSelfApi.profile(), []))
  const [data, setData] = useState<AdminProfile | null>(null)
  const current = data ?? profile.data

  /** Profil o'zgargach sessiyani ham yangilaymiz — topbar shu yerdan o'qiydi. */
  const handleSaved = (updated: AdminProfile) => {
    setData(updated)
    result.show('Muvaffaqiyatli saqlandi')

    const session = readSession()
    if (session) {
      const nextSession = {
        ...session,
        user: {
          ...session.user,
          fullname: updated.fullname,
          photo: updated.photo ?? '',
        },
      }
      writeSession(nextSession)
      signIn(nextSession)
    }
  }

  return (
    <>
      <h1 className="admin-page-title">Shaxsiy ma’lumotlar</h1>
      <div className="admin-subhead">
        <span>Profil</span>
        <span className="dot" />
      </div>

      <DataState loading={profile.loading} error={profile.error} onRetry={profile.reload}>
        {current && (
          <div className="admin-sidetabs">
            <div className="admin-sidetabs__nav">
              {tabs.map((t, i) => (
                <button
                  key={t}
                  type="button"
                  className={`admin-sidetab${tab === i ? ' is-active' : ''}`}
                  onClick={() => setTab(i)}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* key — tab almashganda kartaning kirish animatsiyasi qayta ishlaydi */}
            <div className="admin-card" key={tab} style={{ padding: 24 }}>
              <div className="admin-dialog__body" style={{ padding: 0 }}>
                {tab === 0 ? (
                  <PersonalTab profile={current} onSaved={handleSaved} />
                ) : (
                  <SecurityTab onSaved={() => result.show('Parol yangilandi')} />
                )}
              </div>
            </div>
          </div>
        )}
      </DataState>

      {result.node}
    </>
  )
}
