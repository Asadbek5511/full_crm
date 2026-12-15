import { useCallback, useRef } from 'react'
import { AdminDialog, DetailRow, formatRole } from './adminUi'
import { fileUrl, paymentsApi, type Payment, type Student } from '../../api'
import { useApi } from '../../api/useApi'

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('sv-SE').replace('T', ' ').slice(0, 19) : '—'

/** Dizayndagi «Student haqida» oynasi — jadvaldagi ko'z tugmasi ochadi. */
export default function StudentViewDialog({
  student,
  onClose,
}: {
  student: Student | null
  onClose: () => void
}) {
  // Yopilish animatsiyasi paytida oyna bo'shab qolmasligi uchun oxirgi qiymat saqlanadi.
  const last = useRef<Student | null>(null)
  if (student) last.current = student
  const data = student ?? last.current

  const id = student?.id
  const payments = useApi<Payment[]>(
    useCallback(() => (id ? paymentsApi.byStudent(id) : Promise.resolve([])), [id]),
    [id],
  )

  const counts = () => {
    if (payments.loading) return { courses: '…', total: '…' }
    if (payments.error) return { courses: '—', total: '—' }
    const list = payments.data ?? []
    return {
      // Bir kursga bir necha to'lov bo'lishi mumkin — kurslar takrorlanmaydi.
      courses: new Set(list.filter((p) => p.status === 'PAID').map((p) => p.courseId)).size,
      total: list.length,
    }
  }
  const { courses, total } = counts()
  const photo = fileUrl(data?.photo)

  return (
    <AdminDialog open={Boolean(student)} onClose={onClose} title="Student haqida" maxWidth="sm">
      <div className="admin-detail">
        <div className="admin-detail__user">
          <span className="admin-detail__avatar">
            {photo ? <img src={photo} alt="" /> : initials(data?.fullname ?? '')}
          </span>
          <h3>{data?.fullname}</h3>
        </div>

        <DetailRow label="Telefon raqami" value={data?.contact || '—'} />
        <DetailRow label="Rol" value={formatRole(data?.role)} />
        <DetailRow label="Ro’yxatdan o’tgan vaqti" value={formatDate(data?.created_at)} />
        <DetailRow label="O’qigan kurslar soni:" value={courses} />
        <DetailRow label="To’lovlar soni" value={total} />
      </div>
    </AdminDialog>
  )
}
