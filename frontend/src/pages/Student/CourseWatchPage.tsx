import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type MouseEvent,
  type SetStateAction,
} from 'react'
import { Link, useParams } from 'react-router-dom'
import Rating from '@mui/material/Rating'
import Button from '@mui/material/Button'
import Avatar from '@mui/material/Avatar'
import CircularProgress from '@mui/material/CircularProgress'
import PlayArrowRounded from '@mui/icons-material/PlayArrowRounded'
import PauseRounded from '@mui/icons-material/PauseRounded'
import PlayCircleFilledRounded from '@mui/icons-material/PlayCircleFilledRounded'
import CheckRounded from '@mui/icons-material/CheckRounded'
import ReplayRounded from '@mui/icons-material/ReplayRounded'
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined'
import DownloadOutlined from '@mui/icons-material/DownloadOutlined'
import ThumbUpOffAltRounded from '@mui/icons-material/ThumbUpOffAltRounded'
import ThumbDownOffAltRounded from '@mui/icons-material/ThumbDownOffAltRounded'
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined'
import VideocamOffOutlined from '@mui/icons-material/VideocamOffOutlined'
import WorkspacePremiumOutlined from '@mui/icons-material/WorkspacePremiumOutlined'
import {
  getPurchasedCourse,
  type WatchLesson,
  type WatchModule,
  type WatchQuestion,
} from './purchasedCourses'
import {
  courseContentApi,
  fileUrl,
  studentSelfApi,
  type CourseContent,
  type StudentLesson,
} from '../../api'
import { apiErrorStatus } from '../../api/client'
import { useAction, useApi } from '../../api/useApi'
import { useLang } from '../../i18n/useLang'
import studentPhoto from '../../assets/landing/mentor2.png'
import { markWatched } from './progress'
import './courseWatch.css'

type TabKey = 'qa' | 'materials' | 'tasks' | 'exams'

/**
 * Kontentni yuklash natijasi. Backend "ruxsat yo'q" (403/404) deganda mock'ka
 * tushmaymiz — aks holda sotib olinmagan kurs ham ko'rinib qolardi.
 */
type ContentResult =
  | { kind: 'ok'; content: CourseContent }
  | { kind: 'denied' }
  | { kind: 'offline' }

/** Backend kontentini sahifa ko'rinishiga (modul → dars) o'giradi. */
function toWatchModules(
  content: CourseContent,
  duration: (minutes: number) => string,
): WatchModule[] {
  return content.sections.map((section) => ({
    id: `s${section.id}`,
    title: section.name,
    duration: duration(section.duration_minutes),
    lessons: section.lessons.map((lesson) => ({
      id: `l${lesson.id}`,
      backendId: lesson.id,
      title: lesson.title,
      duration: duration(lesson.duration_minutes),
      videoUrl: lesson.video_url,
      // Faqat admin biriktirgan muqova. Bo'lmasa brauzer videoning o'z
      // birinchi kadrini ko'rsatadi — begona "bezak" rasm chiqmaydi.
      poster: lesson.poster ?? undefined,
      completed: false,
      description: lesson.description ?? '',
      materials: lesson.materials.map((file) => ({
        id: `m${file.id}`,
        name: file.name,
        size: file.size ?? '',
        url: file.file,
      })),
    })),
  }))
}

export default function CourseWatchPage() {
  const { t } = useLang()
  const { courseId } = useParams()

  /** 140 → "2 soat 20 daqiqa". */
  const duration = useCallback(
    (total: number) => {
      const hours = Math.floor(total / 60)
      const minutes = total % 60
      if (!hours) return `${minutes} ${t('daqiqa')}`
      return minutes ? `${hours} ${t('soat')} ${minutes} ${t('daqiqa')}` : `${hours} ${t('soat')}`
    },
    [t],
  )

  // Modullar va darslar backenddan keladi. Server o'chiq bo'lsa demo mock'ga
  // tushamiz — savol-javob, vazifa va imtihonlar esa hamisha mock'dan (DB'da yo'q).
  const content = useApi<ContentResult>(
    useCallback(async (): Promise<ContentResult> => {
      try {
        return { kind: 'ok', content: await courseContentApi.get(courseId ?? '') }
      } catch (err) {
        const status = apiErrorStatus(err)
        return status === 403 || status === 404 ? { kind: 'denied' } : { kind: 'offline' }
      }
    }, [courseId]),
  )
  const result = content.data
  const apiContent = result?.kind === 'ok' ? result.content : undefined
  const mock = getPurchasedCourse(courseId)

  /**
   * Ustoz shu kurs guruhida yaratgan darslar — videosi va uy vazifasi bilan.
   * Kurs kontentidan alohida ro'yxat: chap panelda birinchi bo'lib turadi.
   */
  const groupLessons = useApi<StudentLesson[]>(
    useCallback(async () => {
      const groups = await studentSelfApi.myGroups()
      const group = groups.find((g) => String(g.course?.id) === String(courseId))
      if (!group) return []

      return studentSelfApi.groupLessons(group.id)
    }, [courseId]),
  )

  const modules = useMemo<WatchModule[]>(() => {
    const mentorModule: WatchModule[] =
      (groupLessons.data ?? []).length > 0
        ? [
            {
              id: 'mentor',
              title: t('Ustoz darslari'),
              duration: `${groupLessons.data!.length} ${t('ta dars')}`,
              lessons: groupLessons.data!.map((l) => {
                const video = l.videos[0]

                return {
                  id: `g${l.id}`,
                  title: l.topic,
                  duration: new Date(l.lesson_date).toLocaleDateString('ru-RU'),
                  videoUrl: video ? (fileUrl(video.file) ?? '') : '',
                  completed: false,
                  description: l.homework?.description ?? '',
                  materials: l.videos.map((v) => ({
                    id: `gv${v.id}`,
                    name: v.name,
                    size: `${(v.size / 1024 / 1024).toFixed(1)} MB`,
                    url: v.file,
                  })),
                  homework: l.homework
                    ? { ...l.homework, status: l.homeworkStatus, id: l.id }
                    : null,
                }
              }),
            },
          ]
        : []

    if (apiContent) return [...mentorModule, ...toWatchModules(apiContent, duration)]
    return result?.kind === 'offline'
      ? [...mentorModule, ...(mock?.modules ?? [])]
      : mentorModule
  }, [apiContent, result, mock, duration, groupLessons.data, t])

  const courseTitle = apiContent?.name ?? mock?.title ?? ''

  // Barcha darslar bitta ro'yxatda — "Keyingi dars" va boshlang'ich darsni topish uchun.
  const flatLessons = useMemo(() => modules.flatMap((m) => m.lessons), [modules])

  const [activeLessonId, setActiveLessonId] = useState<string>()
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({})

  useEffect(() => {
    setVideoError(false)
    setPlaying(false)
    setProgress(0)
  }, [activeLessonId])

  // Ochilgan dars «ko'rilgan» deb belgilanadi — kurs kartasidagi foiz shundan.
  useEffect(() => {
    if (!courseId || !activeLessonId) return
    markWatched(courseId, activeLessonId, flatLessons.length)
  }, [courseId, activeLessonId, flatLessons.length])
  const [tab, setTab] = useState<TabKey>('qa')
  /** Video yuklanmasa (fayl o'chirilgan yoki manba noto'g'ri) shu bayroq yonadi. */
  const [videoError, setVideoError] = useState(false)

  // Kontent yuklangach — birinchi ko'rilmagan darsni tanlab, modulini ochamiz.
  // Ustoz darslari kechroq kelishi mumkin, shuning uchun ular yuklanguncha
  // kutamiz — aks holda ro'yxatning birinchi darsi noto'g'ri tanlanardi.
  useEffect(() => {
    if (activeLessonId || flatLessons.length === 0 || groupLessons.loading) return
    const first = flatLessons.find((l) => !l.completed) ?? flatLessons[0]
    const mod = modules.find((m) => m.lessons.some((l) => l.id === first.id))
    setActiveLessonId(first.id)
    setOpenModules(mod ? { [mod.id]: true } : {})
  }, [activeLessonId, flatLessons, modules, groupLessons.loading])

  const [questions, setQuestions] = useState<WatchQuestion[]>(mock?.questions ?? [])
  const [asking, setAsking] = useState(false)
  const [questionText, setQuestionText] = useState('')

  /** Bir savolga bitta ovoz beriladi; qayta bosilsa ovoz qaytariladi. */
  const [votes, setVotes] = useState<Record<string, 'up' | 'down'>>({})
  /** Javob yozilayotgan savol id'si. */
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')

  // Video player holati.
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)

  const activeLesson: WatchLesson | undefined = useMemo(
    () => flatLessons.find((l) => l.id === activeLessonId) ?? flatLessons[0],
    [flatLessons, activeLessonId],
  )

  /** Dars → o'quvchi bahosi. Backenddan kelgan `my_grade` bilan to'ldiriladi. */
  const [grades, setGrades] = useState<Record<string, number>>({})
  const [ratingSaved, setRatingSaved] = useState(false)
  const rateAction = useAction((lessonId: number, grade: number) =>
    courseContentApi.rateLesson(lessonId, grade),
  )

  useEffect(() => {
    if (!apiContent) return
    const saved: Record<string, number> = {}
    apiContent.sections.forEach((section) =>
      section.lessons.forEach((lesson) => {
        if (lesson.my_grade != null) saved[`l${lesson.id}`] = lesson.my_grade
      }),
    )
    setGrades(saved)
  }, [apiContent])

  // Dars almashsa — player boshidan, baho holati ham tozalanadi.
  useEffect(() => {
    setPlaying(false)
    setProgress(0)
    setRatingSaved(false)
  }, [activeLessonId])

  if (content.loading) {
    return (
      <div className="cw-loading">
        <CircularProgress size={26} />
        <span>{t('Yuklanmoqda…')}</span>
      </div>
    )
  }

  if (result?.kind === 'denied' || !activeLesson) {
    return (
      <div className="cw-missing">
        <p>
          {result?.kind === 'denied' ? t('Bu kurs sizda mavjud emas') : t('Kurs topilmadi')}.
        </p>
        <Button component={Link} to="/student/my-courses" variant="contained">
          {t('Mening kurslarim')}
        </Button>
      </div>
    )
  }

  const activeIndex = flatLessons.findIndex((l) => l.id === activeLesson.id)
  const nextLesson = flatLessons[activeIndex + 1]

  // Backend kontenti bo'lmasa (mock rejimi) — dizayndagi baho ko'rsatiladi.
  const activeRating = grades[activeLesson.id] ?? (apiContent ? 0 : (mock?.userRating ?? 0))

  const selectLesson = (moduleId: string, lessonId: string) => {
    setActiveLessonId(lessonId)
    setOpenModules((prev) => ({ ...prev, [moduleId]: true }))
  }

  const goNext = () => {
    if (!nextLesson) return
    const mod = modules.find((m) => m.lessons.some((l) => l.id === nextLesson.id))
    selectLesson(mod?.id ?? '', nextLesson.id)
  }

  /** Bahoni backendga yozadi; saqlanmasa avvalgi holatga qaytaradi. */
  const submitRating = async (value: number) => {
    const key = activeLesson.id
    const previous = grades[key]

    setGrades((prev) => ({ ...prev, [key]: value }))
    setRatingSaved(false)

    // Mock rejimida saqlash uchun dars id'si yo'q — baho faqat ekranda qoladi.
    if (!activeLesson.backendId) return

    const saved = await rateAction.run(activeLesson.backendId, value)
    if (!saved) {
      setGrades((prev) => {
        const next = { ...prev }
        if (previous == null) delete next[key]
        else next[key] = previous
        return next
      })
      return
    }

    setRatingSaved(true)
  }

  const togglePlay = () => {
    const v = videoRef.current
    // Manbasi yo'q darsda pleyer bilan ishlashning ma'nosi yo'q.
    if (!v || !hasVideo) return
    if (v.paused) {
      void v.play()
      setPlaying(true)
    } else {
      v.pause()
      setPlaying(false)
    }
  }

  /** Darsga video biriktirilganmi — bo'lmasa pleyer o'rniga izoh chiqadi. */
  const hasVideo = Boolean(activeLesson.videoUrl)

  /**
   * Muqova yo'q bo'lsa manbaga `#t=0.1` qo'shamiz: shunda brauzer birinchi
   * kadrni chizib qo'yadi va pleyer qora to'rtburchak bo'lib turmaydi.
   * (Chrome/Firefox `preload="metadata"` bilan o'zi ham chizadi, Safari yo'q.)
   */
  const videoSrc =
    !activeLesson.poster && activeLesson.videoUrl && !activeLesson.videoUrl.includes('#')
      ? `${activeLesson.videoUrl}#t=0.1`
      : activeLesson.videoUrl

  const onTimeUpdate = () => {
    const v = videoRef.current
    if (v && v.duration) setProgress((v.currentTime / v.duration) * 100)
  }

  const seek = (e: MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current
    if (!v || !v.duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    v.currentTime = ((e.clientX - rect.left) / rect.width) * v.duration
  }

  const submitQuestion = () => {
    const text = questionText.trim()
    if (!text) return
    setQuestions((prev) => [
      {
        id: `q${Date.now()}`,
        author: t('Siz'),
        avatar: studentPhoto,
        date: t('hozir'),
        text,
        likes: 0,
        answers: [],
      },
      ...prev,
    ])
    setQuestionText('')
    setAsking(false)
  }

  const vote = (id: string, kind: 'up' | 'down') =>
    setVotes((prev) => {
      const next = { ...prev }
      if (next[id] === kind) delete next[id]
      else next[id] = kind
      return next
    })

  const openReply = (id: string) => {
    setReplyTo((prev) => (prev === id ? null : id))
    setReplyText('')
  }

  const submitReply = (id: string) => {
    const text = replyText.trim()
    if (!text) return
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === id
          ? {
              ...q,
              answers: [
                ...q.answers,
                {
                  author: t('Siz'),
                  role: t('O‘quvchi'),
                  avatar: studentPhoto,
                  date: t('hozir'),
                  text,
                },
              ],
            }
          : q,
      ),
    )
    setReplyText('')
    setReplyTo(null)
  }

  const answersCount = questions.reduce((sum, q) => sum + q.answers.length, 0)

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'qa', label: 'Q&A' },
    { key: 'materials', label: t('Materiallar') },
    { key: 'tasks', label: t('Vazifalar') },
    { key: 'exams', label: t('Imtihonlar') },
  ]

  return (
    <div className="cw">
      {/* -------------------- Chap sidebar: modul/dars ro'yxati -------------------- */}
      <aside className="cw-side">
        <div className="cw-side__head">
          <h2>{courseTitle}</h2>
        </div>

        <div className="cw-side__list">
          {modules.map((m) => {
            const open = openModules[m.id]
            return (
              <div className={`cw-mod${open ? ' is-open' : ''}`} key={m.id}>
                <button className="cw-mod__head" onClick={() => toggle(setOpenModules, m.id)}>
                  <span className="cw-mod__info">
                    <strong>{m.title}</strong>
                    <span>{m.duration}</span>
                  </span>
                  <PlayArrowRounded className="cw-mod__caret" />
                </button>

                {open && (
                  <ul className="cw-less">
                    {m.lessons.map((l) => {
                      const isActive = l.id === activeLesson.id
                      return (
                        <li key={l.id}>
                          <button
                            className={`cw-less__row${isActive ? ' is-active' : ''}`}
                            onClick={() => selectLesson(m.id, l.id)}
                          >
                            <PlayCircleFilledRounded className="cw-less__play" />
                            <span className="cw-less__info">
                              <strong>{l.title}</strong>
                              <span>{l.duration}</span>
                            </span>
                            <span className="cw-less__status">
                              {l.completed ? (
                                <CheckRounded sx={{ fontSize: 18 }} />
                              ) : isActive ? (
                                <ReplayRounded sx={{ fontSize: 18 }} />
                              ) : null}
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      </aside>

      {/* -------------------------- Asosiy kontent -------------------------- */}
      <main className="cw-main">
        <div className="cw-main__head">
          <h1>{activeLesson.title}</h1>
          <Button
            variant="contained"
            onClick={goNext}
            disabled={!nextLesson}
            sx={{ borderRadius: '10px', height: 44, px: '20px', flexShrink: 0 }}
          >
            {t('Keyingi dars')}
          </Button>
        </div>

        {/* Video player */}
        <div className="cw-player">
          {hasVideo && !videoError ? (
            <>
              <video
                ref={videoRef}
                key={activeLesson.id}
                className="cw-player__video"
                src={videoSrc}
                poster={activeLesson.poster}
                onTimeUpdate={onTimeUpdate}
                onEnded={() => setPlaying(false)}
                onError={() => {
                  setVideoError(true)
                  setPlaying(false)
                }}
                onClick={togglePlay}
                controlsList="nodownload"
                preload="metadata"
                playsInline
              />
              {!playing && (
                <button className="cw-player__big" onClick={togglePlay} aria-label={t('Video')}>
                  <PlayArrowRounded sx={{ fontSize: 40 }} />
                </button>
              )}
              <div className="cw-player__bar">
                <button className="cw-player__toggle" onClick={togglePlay} aria-label={t('Video')}>
                  {playing ? (
                    <PauseRounded sx={{ fontSize: 22 }} />
                  ) : (
                    <PlayArrowRounded sx={{ fontSize: 22 }} />
                  )}
                </button>
                <div className="cw-player__track" onClick={seek}>
                  <div className="cw-player__fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            </>
          ) : (
            /* Video yo'q yoki yuklanmadi — jim turgan pleyer o'rniga aniq izoh. */
            <div className="cw-player__empty">
              <VideocamOffOutlined sx={{ fontSize: 40 }} />
              <p>
                {videoError
                  ? t('Videoni yuklab bo‘lmadi')
                  : t('Bu darsga hali video yuklanmagan')}
              </p>
              <span>{t('Video ustoz tomonidan yuklanadi')}</span>
            </div>
          )}
        </div>

        {/* Reyting — backendga saqlanadi (bitta dars, bitta baho). */}
        <div className="cw-rate">
          <p>{t('Darsni boholashni istaysizmi?')}</p>
          <Rating
            value={activeRating}
            onChange={(_, value) => {
              if (value) void submitRating(value)
            }}
            disabled={rateAction.loading}
            size="large"
          />
          {rateAction.loading && <span className="cw-rate__hint">{t('Saqlanmoqda')}…</span>}
          {!rateAction.loading && rateAction.error && (
            <span className="cw-rate__hint cw-rate__hint--error">{rateAction.error}</span>
          )}
          {!rateAction.loading && !rateAction.error && ratingSaved && (
            <span className="cw-rate__hint">{t('Bahoyingiz saqlandi')}</span>
          )}
        </div>

        {/* Tablar */}
        <div className="cw-tabs">
          {tabs.map((tb) => (
            <button
              key={tb.key}
              className={`cw-tab${tab === tb.key ? ' is-active' : ''}`}
              onClick={() => setTab(tb.key)}
            >
              {tb.label}
            </button>
          ))}
        </div>

        {/* Tab kontenti */}
        {tab === 'qa' && (
          <section className="cw-qa">
            <div className="cw-qa__head">
              <div>
                <h3>{t('Savol va javoblar')}</h3>
                <p className="cw-qa__stats">
                  {t('Savollar')}: {questions.length} {t('ta')} {t('Javoblar')}: {answersCount}{' '}
                  {t('ta')}
                </p>
              </div>
              <Button
                variant="contained"
                onClick={() => setAsking((v) => !v)}
                sx={{ borderRadius: '10px', height: 44, px: '20px' }}
              >
                {t('Savol so‘rash')}
              </Button>
            </div>

            {asking && (
              <div className="cw-ask">
                <textarea
                  autoFocus
                  rows={3}
                  placeholder={t('Ushbu dars bo‘yicha savolingizni yozing...')}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                />
                <div className="cw-ask__actions">
                  <Button
                    variant="text"
                    onClick={() => {
                      setAsking(false)
                      setQuestionText('')
                    }}
                    sx={{ borderRadius: '8px', height: 40 }}
                  >
                    {t('Bekor qilish')}
                  </Button>
                  <Button
                    variant="contained"
                    onClick={submitQuestion}
                    disabled={!questionText.trim()}
                    sx={{ borderRadius: '8px', height: 40 }}
                  >
                    {t('Yuborish')}
                  </Button>
                </div>
              </div>
            )}

            <h4 className="cw-qa__all">{t('Barcha savollar')}</h4>
            {questions.length === 0 && (
              <p className="cw-muted">{t('Hali savol berilmagan')}.</p>
            )}
            <ul className="cw-qlist">
              {questions.map((q) => (
                <li key={q.id} className="cw-q">
                  <Avatar src={q.avatar} sx={{ width: 40, height: 40 }}>
                    {q.author.slice(0, 1)}
                  </Avatar>
                  <div className="cw-q__body">
                    <strong className="cw-q__author">{q.author}</strong>
                    <p className="cw-q__text">{q.text}</p>
                    <div className="cw-q__actions">
                      <button
                        className={`cw-q__act${votes[q.id] === 'up' ? ' is-on' : ''}`}
                        onClick={() => vote(q.id, 'up')}
                        aria-label={t('Yoqdi')}
                      >
                        <ThumbUpOffAltRounded sx={{ fontSize: 18 }} />
                        {q.likes + (votes[q.id] === 'up' ? 1 : 0)}
                      </button>
                      <button
                        className={`cw-q__act${votes[q.id] === 'down' ? ' is-on' : ''}`}
                        onClick={() => vote(q.id, 'down')}
                        aria-label={t('Yoqmadi')}
                      >
                        <ThumbDownOffAltRounded sx={{ fontSize: 18 }} />
                      </button>
                      <button className="cw-q__act" onClick={() => openReply(q.id)}>
                        {t('Javob berish')}
                      </button>
                      <span className="cw-q__date">· {q.date}</span>
                    </div>

                    {q.answers.map((a, i) => (
                      <div className="cw-answer" key={`${q.id}-a${i}`}>
                        <Avatar src={a.avatar} sx={{ width: 32, height: 32 }}>
                          {a.author.slice(0, 1)}
                        </Avatar>
                        <div>
                          <strong className="cw-q__author">
                            {a.author}
                            <span className="cw-answer__badge">{a.role}</span>
                          </strong>
                          <p className="cw-q__text">{a.text}</p>
                        </div>
                      </div>
                    ))}

                    {replyTo === q.id && (
                      <div className="cw-ask cw-ask--reply">
                        <textarea
                          autoFocus
                          rows={2}
                          placeholder={t('Javobingizni yozing...')}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                        />
                        <div className="cw-ask__actions">
                          <Button
                            variant="text"
                            onClick={() => setReplyTo(null)}
                            sx={{ borderRadius: '8px', height: 36 }}
                          >
                            {t('Bekor qilish')}
                          </Button>
                          <Button
                            variant="contained"
                            onClick={() => submitReply(q.id)}
                            disabled={!replyText.trim()}
                            sx={{ borderRadius: '8px', height: 36 }}
                          >
                            {t('Yuborish')}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {tab === 'materials' && (
          <section className="cw-materials">
            {activeLesson.materials.length > 0 ? (
              <ul>
                {activeLesson.materials.map((f) => (
                  <li key={f.id}>
                    <span className="cw-file">
                      <DescriptionOutlined sx={{ fontSize: 22, color: '#3b81f4' }} />
                      <span>
                        <strong>{f.name}</strong>
                        <em>{f.size}</em>
                      </span>
                    </span>
                    <a className="cw-file__dl" href={f.url} download>
                      <DownloadOutlined sx={{ fontSize: 18 }} />
                      {t('Yuklab olish')}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="cw-muted">{t('Bu dars uchun material yo‘q')}.</p>
            )}
          </section>
        )}

        {tab === 'tasks' && (
          <section className="cw-rows">
            {/* Ustoz shu darsga bergan uy vazifasi — matni, videosi va topshirish havolasi. */}
            {activeLesson.homework && (
              <div className="cw-row">
                <span className="cw-row__icon">
                  <AssignmentOutlined sx={{ fontSize: 22, color: '#3b81f4' }} />
                </span>
                <div className="cw-row__body">
                  <strong>{activeLesson.homework.description}</strong>
                  {activeLesson.homework.video && (
                    <a
                      className="stud-hw__video"
                      href={fileUrl(activeLesson.homework.video)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t('Vazifa videosi')}
                    </a>
                  )}
                </div>
                <Button
                  component={Link}
                  to={`/student/homework/${activeLesson.homework.id}`}
                  variant="contained"
                  size="small"
                  sx={{ borderRadius: '8px', px: '14px' }}
                >
                  {t('Topshirish')}
                </Button>
              </div>
            )}

            {!activeLesson.homework && (
              <p className="cw-muted">{t('Bu dars uchun vazifa berilmagan')}.</p>
            )}
          </section>
        )}

        {tab === 'exams' && (
          <section className="cw-rows">
            {(mock?.exams ?? []).map((exam) => (
              <div key={exam.id} className="cw-row">
                <span className="cw-row__icon">
                  <WorkspacePremiumOutlined sx={{ fontSize: 22, color: '#3b81f4' }} />
                </span>
                <div className="cw-row__body">
                  <strong>{exam.title}</strong>
                  <span>
                    {exam.date}
                    {exam.score ? ` · ${exam.score}` : ''}
                  </span>
                </div>
                <span className={`cw-badge cw-badge--${exam.status === 'O‘tildi' ? 'ok' : 'wait'}`}>
                  {t(exam.status)}
                </span>
              </div>
            ))}
          </section>
        )}
      </main>
    </div>
  )
}


/** Modul ro'yxatidagi ochiq/yopiq holatni almashtiradi. */
function toggle(setter: Dispatch<SetStateAction<Record<string, boolean>>>, id: string) {
  setter((prev) => ({ ...prev, [id]: !prev[id] }))
}
