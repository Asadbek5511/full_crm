import { useCallback, useEffect, useState } from 'react'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import { PageHeader, DataState } from '../Admin/adminUi'
import FileUpload from '../../components/FileUpload'
import { apiErrorMessage, fileUrl, mentorApi, type MentorProfile } from '../../api'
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
  profile: MentorProfile
  onSaved: () => void
}) {
  const [fullname, setFullname] = useState(profile.fullname)
  const [address, setAddress] = useState(profile.address ?? '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Profil qayta yuklanganda formani yangilaymiz.
  useEffect(() => {
    setFullname(profile.fullname)
    setAddress(profile.address ?? '')
  }, [profile])

  const save = async () => {
    setSaving(true)
    setError('')
    setMessage('')
    try {
      await mentorApi.updateProfile({ fullname: fullname.trim(), address: address.trim() })
      setMessage('Saqlandi')
      onSaved()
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
          label="F.I.O"
          value={fullname}
          onChange={(e) => setFullname(e.target.value)}
          fullWidth
        />
        <TextField label="Email" value={profile.email} fullWidth disabled />
        <TextField label="Telefon" value={profile.contact} fullWidth disabled />
        <TextField
          label="Manzil"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          fullWidth
        />
      </div>

      {error && <p className="admin-datastate admin-datastate--error">{error}</p>}
      {message && <p className="cell-muted">{message}</p>}

      <div className="admin-form-actions">
        <Button
          variant="contained"
          onClick={save}
          disabled={saving || !fullname.trim()}
          sx={{ borderRadius: '8px', px: '20px', height: 44 }}
        >
          Saqlash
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
      await mentorApi.changePassword({ currentPassword, newPassword })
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

export default function ProfilePage() {
  const [tab, setTab] = useState(0)
  const profile = useApi<MentorProfile>(useCallback(() => mentorApi.profile(), []))

  return (
    <>
      <PageHeader homeTo="/mentor/dashboard" crumbs={['Profil']} title="Profil" />

      <DataState loading={profile.loading} error={profile.error} onRetry={profile.reload}>
        {profile.data && (
          <>
            <div className="admin-profile-card">
              {fileUrl(profile.data.photo) ? (
                <img
                  className="admin-profile-card__avatar"
                  src={fileUrl(profile.data.photo)}
                  alt=""
                />
              ) : (
                <span className="admin-profile-card__avatar">
                  {initials(profile.data.fullname)}
                </span>
              )}
              <div className="admin-profile-card__meta">
                <h2>{profile.data.fullname}</h2>
                <p>
                  Mentor · {profile.data.groups_count} guruh · {profile.data.email}
                </p>
              </div>
              <div className="admin-profile-card__actions">
                <FileUpload
                  compact
                  accept="image"
                  label="Rasm yuklash"
                  value={profile.data.photo ?? null}
                  onChange={async (file) => {
                    await mentorApi.updateProfile({ photo: file?.filename ?? '' })
                    profile.reload()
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

              {tab === 0 ? (
                <PersonalTab profile={profile.data} onSaved={profile.reload} />
              ) : (
                <SecurityTab />
              )}
            </div>
          </>
        )}
      </DataState>
    </>
  )
}
