import { useCallback, useRef } from 'react'
import EditOutlined from '@mui/icons-material/EditOutlined'
import FacebookOutlined from '@mui/icons-material/FacebookOutlined'
import TelegramOutlined from '@mui/icons-material/Telegram'
import LinkedIn from '@mui/icons-material/LinkedIn'
import Instagram from '@mui/icons-material/Instagram'
import GitHub from '@mui/icons-material/GitHub'
import { AdminButton, AdminDialog, DetailRow, formatRole } from './adminUi'
import { coursesApi, fileUrl, type Course, type Teacher } from '../../api'
import { useApi } from '../../api/useApi'

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('sv-SE').replace('T', ' ').slice(0, 19) : '—'

/** Havolani to'liq URL'ga keltiradi — dizaynda «Telegram.me» kabi yoziladi. */
const toUrl = (v?: string | null) => {
  const value = v?.trim()
  if (!value) return null
  return /^https?:\/\//i.test(value) ? value : `https://${value}`
}

/** Dizayndagi «Mentor haqida» oynasi (Mentors.png). */
export default function MentorViewDialog({
  mentor,
  onClose,
  onEdit,
  onOpenCourses,
}: {
  mentor: Teacher | null
  onClose: () => void
  onEdit: (mentor: Teacher) => void
  onOpenCourses: (mentor: Teacher) => void
}) {
  // Yopilish animatsiyasi paytida oyna bo'shab qolmasligi uchun.
  const last = useRef<Teacher | null>(null)
  if (mentor) last.current = mentor
  const data = mentor ?? last.current

  const id = mentor?.id
  const courses = useApi<Course[]>(
    useCallback(() => (id ? coursesApi.list() : Promise.resolve([])), [id]),
    [id],
  )

  const mine = (courses.data ?? []).filter((c) => c.teacherId === id)
  const photo = fileUrl(data?.photo)

  const socials = [
    { url: toUrl(data?.facebook), icon: <FacebookOutlined />, label: 'Facebook' },
    { url: toUrl(data?.telegram), icon: <TelegramOutlined />, label: 'Telegram' },
    { url: toUrl(data?.instagram), icon: <Instagram />, label: 'Instagram' },
    { url: toUrl(data?.linkedin), icon: <LinkedIn />, label: 'LinkedIn' },
    { url: toUrl(data?.github), icon: <GitHub />, label: 'GitHub' },
  ].filter((s) => s.url)

  const portfolio = toUrl(data?.portfolio) ?? toUrl(data?.website)

  return (
    <AdminDialog open={Boolean(mentor)} onClose={onClose} title="Mentor haqida" maxWidth="sm">
      <div className="admin-detail">
        <div className="admin-detail__user">
          <span className="admin-detail__avatar">
            {photo ? <img src={photo} alt="" /> : initials(data?.fullname ?? '')}
          </span>
          <div>
            <h3>{data?.fullname}</h3>
            {data?.profession && <p className="admin-detail__sub">{data.profession}</p>}
          </div>
        </div>

        <h4 className="admin-detail__section">To’liq ma’lumotlar</h4>
        <DetailRow label="Telefon raqami" value={data?.contact || '—'} />
        <DetailRow label="Rol" value={formatRole(data?.role, 'TEACHER')} />
        <DetailRow label="Ro’yxatdan o’tgan vaqti" value={formatDate(data?.created_at)} />
        <DetailRow label="Ish tajribasi" value={data?.experience || '—'} />
        <DetailRow label="Kasbi:" value={data?.profession || '—'} />
        {data?.bio && <DetailRow label="Qisqacha" value={data.bio} />}

        <h4 className="admin-detail__section">
          Kurslar
          {data && mine.length > 0 && (
            <button
              type="button"
              className="admin-detail__more"
              onClick={() => onOpenCourses(data)}
            >
              Barchasi ({mine.length})
            </button>
          )}
        </h4>
        {courses.loading ? (
          <DetailRow label="Nomi" value="…" />
        ) : mine.length ? (
          mine.map((c) => <DetailRow key={c.id} label="Nomi" value={c.name} />)
        ) : (
          <DetailRow label="Nomi" value="Kurs biriktirilmagan" />
        )}

        <h4 className="admin-detail__section">Ijtimoiy tarmoq sahifalari:</h4>
        <div className="admin-detail__links">
          {socials.length === 0 && !portfolio && (
            <span className="admin-detail__label">Havolalar kiritilmagan</span>
          )}
          {socials.map((s) => (
            <a
              key={s.label}
              className="admin-sociallink"
              href={s.url!}
              target="_blank"
              rel="noreferrer"
              title={s.label}
              aria-label={s.label}
            >
              {s.icon}
            </a>
          ))}
          {portfolio && (
            <a
              className="admin-sociallink admin-sociallink--text"
              href={portfolio}
              target="_blank"
              rel="noreferrer"
            >
              Portfolio
            </a>
          )}
          {data && (
            <AdminButton
              variant="outline"
              size="sm"
              className="admin-detail__edit"
              startIcon={<EditOutlined />}
              onClick={() => onEdit(data)}
            >
              Tahrirlash
            </AdminButton>
          )}
        </div>
      </div>
    </AdminDialog>
  )
}
