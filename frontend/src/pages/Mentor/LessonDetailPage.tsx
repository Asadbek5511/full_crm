import { useCallback, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import MovieOutlined from '@mui/icons-material/MovieOutlined'
import CloudUploadOutlined from '@mui/icons-material/CloudUploadOutlined'
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined'
import { PageHeader, StatusChip, DataState, AdminButton, useResultDialog } from '../Admin/adminUi'
import { tableSx } from '../Admin/tableStyles'
import HomeworkFormDialog from './HomeworkFormDialog'
import {
  apiErrorMessage,
  fileUrl,
  lessonsApi,
  mentorApi,
  type AttendanceStatus,
  type HomeworkReviewItem,
  type MentorLesson,
  type MentorStudent,
} from '../../api'
import { useApi } from '../../api/useApi'

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' })

const shortTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })

const attendanceLabels: Record<
  AttendanceStatus,
  { label: string; tone: 'success' | 'warning' | 'error' }
> = {
  PRESENT: { label: 'Keldi', tone: 'success' },
  LATE: { label: 'Kechikdi', tone: 'warning' },
  ABSENT: { label: 'Kelmadi', tone: 'error' },
}

const reviewLabels: Record<
  HomeworkReviewItem['status'],
  { label: string; tone: 'info' | 'success' | 'error' }
> = {
  RENDING: { label: 'Kutayotgan', tone: 'info' },
  ACCEPTED: { label: 'Qabul qilingan', tone: 'success' },
  REJECTED: { label: 'Qaytarilgan', tone: 'error' },
}

type Detail = {
  lesson: MentorLesson
  students: MentorStudent[]
  marks: Map<number, AttendanceStatus>
  responses: HomeworkReviewItem[]
}

/**
 * Bitta guruh darsi: davomat va shu darsga topshirilgan uy vazifalari.
 * «Asosiy» dagi so'nggi darslar ro'yxati ham shu sahifaga olib keladi.
 */
export default function LessonDetailPage() {
  const { id } = useParams()
  const lessonId = Number(id)
  const [homeworkOpen, setHomeworkOpen] = useState(false)
  const [videoBusy, setVideoBusy] = useState(false)
  const [videoError, setVideoError] = useState('')
  const videoRef = useRef<HTMLInputElement>(null)
  const result = useResultDialog()

  const detail = useApi<Detail | null>(
    useCallback(async () => {
      // Mentor panelida bitta dars uchun alohida endpoint yo'q — ro'yxatdan olamiz.
      const lessons = await mentorApi.lessons()
      const lesson = lessons.find((l) => l.id === lessonId)
      if (!lesson) return null

      const [students, marks, responses] = await Promise.all([
        mentorApi.groupStudents(lesson.group.id).catch(() => [] as MentorStudent[]),
        mentorApi.lessonAttendance(lesson.group.id, lesson.id).catch(() => []),
        mentorApi.homeworkResponses().catch(() => [] as HomeworkReviewItem[]),
      ])

      return {
        lesson,
        students,
        marks: new Map(marks.map((m) => [m.studentId, m.status])),
        responses: responses.filter((r) => r.homework.lesson.id === lesson.id),
      }
    }, [lessonId]),
    [lessonId],
  )

  const uploadVideo = async (file?: File | null) => {
    if (!file || !lessonId) return

    setVideoBusy(true)
    setVideoError('')
    try {
      await lessonsApi.addVideo(lessonId, file)
      detail.reload()
      result.show('Dars videosi yuklandi')
    } catch (err) {
      setVideoError(apiErrorMessage(err))
    } finally {
      setVideoBusy(false)
      if (videoRef.current) videoRef.current.value = ''
    }
  }

  const deleteVideo = async (videoId: number) => {
    setVideoBusy(true)
    setVideoError('')
    try {
      await lessonsApi.removeVideo(videoId)
      detail.reload()
    } catch (err) {
      setVideoError(apiErrorMessage(err))
    } finally {
      setVideoBusy(false)
    }
  }

  const data = detail.data
  const lesson = data?.lesson
  const attended = data ? [...data.marks.values()].filter((s) => s !== 'ABSENT').length : 0

  const stats = [
    { value: data?.students.length ?? 0, label: 'O’quvchilar', color: '#3b81f4', bg: '#eef4ff' },
    {
      value: data?.marks.size ? `${attended}/${data.marks.size}` : 'Olinmagan',
      label: 'Davomat',
      color: '#26bf56',
      bg: '#e7f9ee',
    },
    { value: lesson?.homework_count ?? 0, label: 'Uy vazifalari', color: '#fd8508', bg: '#fff2e3' },
    { value: data?.responses.length ?? 0, label: 'Topshirilgan', color: '#7c3aed', bg: '#f3edff' },
  ]

  return (
    <>
      <PageHeader
        homeTo="/mentor/dashboard"
        crumbs={['Darslar', lesson?.topic ?? 'Dars']}
        title={lesson?.topic ?? 'Dars'}
        action={
          lesson ? (
            <AdminButton
              onClick={() => setHomeworkOpen(true)}
              startIcon={<AssignmentOutlined sx={{ fontSize: 18 }} />}
            >
              Vazifa berish
            </AdminButton>
          ) : undefined
        }
      />

      <DataState
        loading={detail.loading}
        error={detail.error}
        onRetry={detail.reload}
        empty={!data}
        emptyText="Dars topilmadi yoki sizga biriktirilmagan"
      >
        {data && lesson && (
          <>
            <div className="admin-card" style={{ padding: 20, marginBottom: 18 }}>
              <div className="admin-detail-grid">
                <div className="admin-detail__row">
                  <span className="admin-detail__label">Guruh</span>
                  <span className="admin-detail__value">
                    <Link to={`/mentor/groups/${lesson.group.id}`}>{lesson.group.name}</Link>
                    {lesson.group.course ? ` · ${lesson.group.course}` : ''}
                  </span>
                </div>
                <div className="admin-detail__row">
                  <span className="admin-detail__label">Sana</span>
                  <span className="admin-detail__value">
                    {shortDate(lesson.created_at)} · {shortTime(lesson.created_at)}
                  </span>
                </div>
              </div>
            </div>

            <div className="admin-stats" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
              {stats.map((s) => (
                <div key={s.label} className="admin-stat">
                  <span className="admin-stat__icon" style={{ background: s.bg, color: s.color }}>
                    <FactCheckOutlined />
                  </span>
                  <span className="admin-stat__meta">
                    <span className="admin-stat__value">{s.value}</span>
                    <span className="admin-stat__label">{s.label}</span>
                  </span>
                </div>
              ))}
            </div>

            <div className="admin-card" style={{ marginTop: 18, padding: '16px 20px 20px' }}>
              <div className="admin-panel-block__head" style={{ padding: 0 }}>
                <h3>Dars videolari</h3>
                <button
                  type="button"
                  className="admin-link-btn"
                  disabled={videoBusy}
                  onClick={() => videoRef.current?.click()}
                >
                  <CloudUploadOutlined sx={{ fontSize: 18 }} />
                  {videoBusy ? 'Yuklanmoqda…' : 'Video yuklash'}
                </button>
                <input
                  ref={videoRef}
                  type="file"
                  hidden
                  accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
                  onChange={(e) => void uploadVideo(e.target.files?.[0])}
                />
              </div>

              {videoError && <p className="admin-dialog__error">{videoError}</p>}

              {lesson.videos.length === 0 ? (
                <p className="admin-datastate">Bu darsga hali video yuklanmagan</p>
              ) : (
                <ul className="mentor-videos">
                  {lesson.videos.map((v) => (
                    <li key={v.id}>
                      <MovieOutlined sx={{ fontSize: 20, color: '#3b81f4' }} />
                      <a href={fileUrl(v.file)} target="_blank" rel="noreferrer">
                        {v.name}
                      </a>
                      <span>{(v.size / 1024 / 1024).toFixed(1)} MB</span>
                      <button
                        type="button"
                        className="admin-actionbtn admin-actionbtn--delete"
                        aria-label="O‘chirish"
                        disabled={videoBusy}
                        onClick={() => void deleteVideo(v.id)}
                      >
                        <DeleteOutlineOutlined />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="admin-card" style={{ marginTop: 18 }}>
              <div className="admin-panel-block__head" style={{ padding: '16px 20px 0' }}>
                <h3>Davomat</h3>
                <Link to={`/mentor/groups/${lesson.group.id}/attendance`}>
                  {data.marks.size ? 'O’zgartirish' : 'Davomat olish'}
                </Link>
              </div>

              {data.students.length === 0 ? (
                <p className="admin-datastate">Guruhda o‘quvchi yo‘q</p>
              ) : (
                <div className="admin-tablewrap">
                  <TableContainer>
                    <Table sx={tableSx}>
                      <TableHead>
                        <TableRow>
                          <TableCell>O’quvchi</TableCell>
                          <TableCell>Telefon</TableCell>
                          <TableCell>Holati</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {data.students.map((s) => {
                          const mark = data.marks.get(s.id)
                          return (
                            <TableRow key={s.id}>
                              <TableCell className="cell-strong">{s.fullname}</TableCell>
                              <TableCell>{s.contact ?? '—'}</TableCell>
                              <TableCell>
                                {mark ? (
                                  <StatusChip
                                    label={attendanceLabels[mark].label}
                                    tone={attendanceLabels[mark].tone}
                                  />
                                ) : (
                                  <StatusChip label="Belgilanmagan" tone="neutral" />
                                )}
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </div>
              )}
            </div>

            <div className="admin-card" style={{ marginTop: 18 }}>
              <div className="admin-panel-block__head" style={{ padding: '16px 20px 0' }}>
                <h3>Uy vazifasi javoblari</h3>
                <Link to="/mentor/homework">Barchasi</Link>
              </div>

              {data.responses.length === 0 ? (
                <p className="admin-datastate">Bu darsga hali javob topshirilmagan</p>
              ) : (
                <div className="admin-tablewrap">
                  <TableContainer>
                    <Table sx={tableSx}>
                      <TableHead>
                        <TableRow>
                          <TableCell>O’quvchi</TableCell>
                          <TableCell>Javobi</TableCell>
                          <TableCell>Holati</TableCell>
                          <TableCell>Bahosi</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {data.responses.map((r) => (
                          <TableRow key={r.id}>
                            <TableCell className="cell-strong">{r.student.fullname}</TableCell>
                            <TableCell>{r.description}</TableCell>
                            <TableCell>
                              <StatusChip
                                label={reviewLabels[r.status].label}
                                tone={reviewLabels[r.status].tone}
                              />
                            </TableCell>
                            <TableCell>{r.result ? `${r.result.grade} ball` : '—'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </div>
              )}
            </div>
          </>
        )}
      </DataState>

      <HomeworkFormDialog
        lesson={homeworkOpen ? (lesson ?? null) : null}
        onClose={() => setHomeworkOpen(false)}
        onSaved={() => {
          detail.reload()
          result.show('Uy vazifasi berildi')
        }}
      />

      {result.node}
    </>
  )
}
