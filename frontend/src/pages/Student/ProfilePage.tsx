import { useCallback, useEffect, useState } from 'react'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Switch from '@mui/material/Switch'
import { PageHeader, DataState } from '../Admin/adminUi'
import FileUpload from '../../components/FileUpload'
import { useAuth } from '../../auth/useAuth'
import { readSession, writeSession } from '../../api/client'
import {
  apiErrorMessage,
  fileUrl,
  studentSelfApi,
  type StudentProfile,
} from '../../api'
import { useApi } from '../../api/useApi'

const tabs = ['Shaxsiy ma’lumotlar', 'Xavfsizlik', 'Bildirishnomalar']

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
  profile: StudentProfile
  onSaved: (updated: StudentProfile) => void
}) {
  const [fullname, setFullname] = useState(profile.fullname)
  const [address, setAddress] = useState(profile.address ?? '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Profil qayta yuklansa forma ham yangilanadi.
  useEffect(() => {
    setFullname(profile.fullname)
    setAddress(profile.address ?? '')
  }, [profile])

  const groupNames = (profile.groups ?? []).map((g) => g.name).join(', ')
  const dirty = fullname !== profile.fullname || address !== (profile.address ?? '')

  const save = async () => {
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const updated = await studentSelfApi.updateProfile({
        fullname: fullname.trim(),
        address: address.trim(),
      })
      setMessage('Saqlandi')
      onSaved(updated)
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const reset = () => {
    setFullname(profile.fullname)
    setAddress(profile.address ?? '')
    setError('')
    setMessage('')
  }

  return (
    <>
      <div className="admin-form-grid">
        <TextField
          label="F.I.Sh"
          value={fullname}
          onChange={(e) => setFullname(e.target.value)}
          fullWidth
        />
        <TextField
          label="Manzil"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Toshkent, Chilonzor"
          fullWidth
        />
        {/* Email va telefon hisobga bog'langan — ularni admin o'zgartiradi. */}
        <TextField label="Email" value={profile.email} fullWidth disabled />
        <TextField label="Telefon" value={profile.contact} fullWidth disabled />
        <TextField
          label="Guruh"
          value={groupNames || 'Guruhga biriktirilmagan'}
          fullWidth
          disabled
        />
        <TextField
          label="Ro‘yxatdan o‘tgan sana"
          value={
            profile.created_at ? new Date(profile.created_at).toLocaleDateString('ru-RU') : '—'
          }
          fullWidth
          disabled
        />
      </div>

      {error && <p className="admin-datastate admin-datastate--error">{error}</p>}
      {message && <p className="cell-muted">{message}</p>}

      <div className="admin-form-actions">
        <Button
          variant="contained"
          onClick={save}
          disabled={saving || !fullname.trim() || !dirty}
          sx={{ borderRadius: '8px', px: '20px', height: 44 }}
        >
          Saqlash
        </Button>
        <Button
          variant="outlined"
          onClick={reset}
          disabled={saving || !dirty}
          sx={{ borderRadius: '8px', height: 44, color: '#344054', borderColor: '#e0e3e6' }}
        >
          Bekor qilish
        </Button>
      </div>
    </>
  )
}

function SecurityTab() {
  const [currentPassword, setCurrent] = useState('')
  const [newPassword, setNew] = useState('')
  const [confirm, setConfirm] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const submit = async () => {
    if (newPassword !== confirm) {
      setError('Yangi parollar mos kelmadi')
      return
    }

    setSaving(true)
    setError('')
    setMessage('')
    try {
      await studentSelfApi.changePassword({ currentPassword, newPassword })
      setMessage('Parol yangilandi')
      setCurrent('')
      setNew('')
      setConfirm('')
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="admin-form-grid">
        <TextField
          className="full"
          label="Joriy parol"
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrent(e.target.value)}
          fullWidth
        />
        <TextField
          label="Yangi parol"
          type="password"
          value={newPassword}
          onChange={(e) => setNew(e.target.value)}
          helperText="Kamida 6 ta belgi"
          fullWidth
        />
        <TextField
          label="Yangi parolni tasdiqlang"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          fullWidth
        />
      </div>

      {error && <p className="admin-datastate admin-datastate--error">{error}</p>}
      {message && <p className="cell-muted">{message}</p>}

      <div className="admin-form-actions">
        <Button
          variant="contained"
          onClick={submit}
          disabled={saving || !currentPassword || newPassword.length < 6}
          sx={{ borderRadius: '8px', px: '20px', height: 44 }}
        >
          Parolni yangilash
        </Button>
      </div>
    </>
  )
}

const notificationRows = [
  {
    key: 'notify_lessons',
    title: 'Dars eslatmalari',
    desc: 'Dars boshlanishidan oldin eslatma oling',
  },
  {
    key: 'notify_homework',
    title: 'Vazifa muddatlari',
    desc: 'Vazifa muddati yaqinlashganda xabar bering',
  },
  {
    key: 'notify_grades',
    title: 'Baholar',
    desc: 'Vazifangiz baholanganda xabar oling',
  },
] as const

function NotificationsTab({
  profile,
  onSaved,
}: {
  profile: StudentProfile
  onSaved: (updated: StudentProfile) => void
}) {
  const [saving, setSaving] = useState('')
  const [error, setError] = useState('')

  const toggle = async (key: (typeof notificationRows)[number]['key'], value: boolean) => {
    setSaving(key)
    setError('')
    try {
      onSaved(await studentSelfApi.updateProfile({ [key]: value }))
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setSaving('')
    }
  }

  return (
    <div>
      {error && <p className="admin-datastate admin-datastate--error">{error}</p>}

      {notificationRows.map((row) => (
        <div key={row.key} className="admin-switch-row">
          <div>
            <h4>{row.title}</h4>
            <p>{row.desc}</p>
          </div>
          <Switch
            checked={profile[row.key]}
            disabled={saving === row.key}
            onChange={(e) => toggle(row.key, e.target.checked)}
          />
        </div>
      ))}
    </div>
  )
}

export default function ProfilePage() {
  const [tab, setTab] = useState(0)
  const { signIn } = useAuth()
  const profile = useApi<StudentProfile>(useCallback(() => studentSelfApi.profile(), []))
  const [data, setData] = useState<StudentProfile | null>(null)

  const current = data ?? profile.data

  /**
   * Profil o'zgarganda sessiyadagi nusxani ham yangilaymiz — topbardagi ism
   * va rasm shu yerdan o'qiladi.
   */
  const handleSaved = (updated: StudentProfile) => {
    setData(updated)

    const session = readSession()
    if (session) {
      const next = {
        ...session,
        user: {
          ...session.user,
          fullname: updated.fullname,
          email: updated.email,
          contact: updated.contact,
          photo: updated.photo ?? '',
        },
      }
      writeSession(next)
      signIn(next)
    }
  }

  return (
    <>
      <PageHeader homeTo="/student/dashboard" crumbs={['Profil']} title="Profil" />

      <DataState loading={profile.loading} error={profile.error} onRetry={profile.reload}>
        {current && (
          <>
            <div className="admin-profile-card">
              {fileUrl(current.photo) ? (
                <img className="admin-profile-card__avatar" src={fileUrl(current.photo)} alt="" />
              ) : (
                <span className="admin-profile-card__avatar">{initials(current.fullname)}</span>
              )}
              <div className="admin-profile-card__meta">
                <h2>{current.fullname}</h2>
                <p>
                  O‘quvchi
                  {(current.groups ?? []).length > 0 &&
                    ` · ${(current.groups ?? []).map((g) => g.name).join(', ')}`}
                  {` · ${current.email}`}
                </p>
                <p className="cell-muted">
                  {current.courses_count ?? 0} ta kurs · {current.certificates_count ?? 0} ta
                  sertifikat
                </p>
              </div>
              <div className="admin-profile-card__actions">
                <FileUpload
                  compact
                  accept="image"
                  label="Rasm yuklash"
                  value={current.photo ?? null}
                  onChange={async (file) => {
                    handleSaved(await studentSelfApi.updateProfile({ photo: file?.filename ?? '' }))
                  }}
                />
              </div>
            </div>

            <div className="admin-card" style={{ padding: '24px' }}>
              <div className="admin-tabs">
                {tabs.map((t, i) => (
                  <button
                    key={t}
                    className={`admin-tab${tab === i ? ' is-active' : ''}`}
                    onClick={() => setTab(i)}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {tab === 0 && <PersonalTab profile={current} onSaved={handleSaved} />}
              {tab === 1 && <SecurityTab />}
              {tab === 2 && <NotificationsTab profile={current} onSaved={handleSaved} />}
            </div>
          </>
        )}
      </DataState>
    </>
  )
}
