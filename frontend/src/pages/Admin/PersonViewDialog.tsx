import { useRef, type ReactNode } from 'react'
import { AdminDialog, DetailRow, formatRole } from './adminUi'
import { fileUrl, type User } from '../../api'

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('sv-SE').replace('T', ' ').slice(0, 19) : '—'

/**
 * «... haqida» oynasi — administrator / mentor / assistent uchun umumiy.
 * O'quvchida to'lov va kurs sanoqlari bor, shuning uchun u alohida
 * `StudentViewDialog` da.
 */
export default function PersonViewDialog({
  person,
  title,
  roleFallback,
  extra,
  onClose,
}: {
  person: User | null
  title: string
  /** Backend rolni qaytarmasa — sahifa bergan rol ko'rsatiladi. */
  roleFallback: string
  /** Rolga xos qo'shimcha qatorlar (masalan mentorning kurslari soni). */
  extra?: ReactNode
  onClose: () => void
}) {
  // Yopilish animatsiyasi paytida oyna bo'shab qolmasligi uchun oxirgi qiymat saqlanadi.
  const last = useRef<User | null>(null)
  if (person) last.current = person
  const data = person ?? last.current
  const photo = fileUrl(data?.photo)

  return (
    <AdminDialog open={Boolean(person)} onClose={onClose} title={title} maxWidth="sm">
      <div className="admin-detail">
        <div className="admin-detail__user">
          <span className="admin-detail__avatar">
            {photo ? <img src={photo} alt="" /> : initials(data?.fullname ?? '')}
          </span>
          <h3>{data?.fullname}</h3>
        </div>

        <DetailRow label="Telefon raqami" value={data?.contact || '—'} />
        <DetailRow label="Email" value={data?.email || '—'} />
        <DetailRow label="Manzil" value={data?.address || '—'} />
        <DetailRow label="Rol" value={formatRole(data?.role, roleFallback)} />
        <DetailRow label="Yaratilgan vaqt" value={formatDate(data?.created_at)} />
        {extra}
      </div>
    </AdminDialog>
  )
}
