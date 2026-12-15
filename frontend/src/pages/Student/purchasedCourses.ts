import type { TechKey } from '../LandingPage/components/techData'
import mentorPhoto from '../../assets/landing/mentor1.png'

/* =============================================================================
 * "Mening kurslarim" + kursni tomosha qilish sahifasi uchun mock ma'lumot.
 * Tuzilma yuborilgan dizayn (Main.svg) ga moslangan. Backend ulangach shu
 * ma'lumotlar API javobiga almashtiriladi.
 * ========================================================================== */

export type WatchMaterial = {
  id: string
  name: string
  size: string
  url: string
}

export type WatchLesson = {
  id: string
  /** Backenddagi `CourseLesson.id` — baho yuborish uchun. Mock darsda bo'lmaydi. */
  backendId?: number
  title: string
  /** Ko'rsatiladigan davomiylik, masalan "10 daqiqa". */
  duration: string
  videoUrl: string
  /**
   * Ixtiyoriy muqova. Berilmasa brauzer videoning o'z birinchi kadrini
   * ko'rsatadi — darsga aloqasi yo'q "bezak" rasm chiqmasligi uchun.
   */
  poster?: string
  /** Ko'rib bo'lingan darslar yonida ✓ chiqadi. */
  completed: boolean
  description: string
  materials: WatchMaterial[]
  /** Ustoz shu darsga bergan uy vazifasi (guruh darslarida). */
  homework?: { id: number; description: string; video: string | null; status: string } | null
}

export type WatchModule = {
  id: string
  title: string
  /** Modul umumiy davomiyligi, masalan "2 soat 20 daqiqa". */
  duration: string
  lessons: WatchLesson[]
}

export type WatchAnswer = {
  author: string
  role: string
  avatar?: string
  date: string
  text: string
}

export type WatchQuestion = {
  id: string
  author: string
  avatar?: string
  date: string
  text: string
  likes: number
  /** Savolga berilgan javoblar — mentor yoki boshqa o'quvchilar. */
  answers: WatchAnswer[]
}

export type WatchTask = {
  id: string
  title: string
  deadline: string
  status: 'Topshirilgan' | 'Tekshirilmoqda' | 'Bajarilmagan'
}

export type WatchExam = {
  id: string
  title: string
  date: string
  status: 'O‘tildi' | 'Kutilmoqda'
  score?: string
}

export type PurchasedCourse = {
  slug: string
  /** Backenddagi kurs nomi — real sotib olingan kurslar bilan solishtirish uchun. */
  backendName: string
  /** Backenddagi kurs id'si — havolalar (`/student/courses/:courseId/watch`) shundan. */
  backendId: number
  tech: TechKey
  title: string
  category: string
  desc: string
  rating: number
  /** Foydalanuvchi bergan baho (0 — hali baholamagan). */
  userRating: number
  mentor: { name: string; role: string; photo: string }
  purchasedAt: string
  price: string
  modules: WatchModule[]
  questions: WatchQuestion[]
  tasks: WatchTask[]
  exams: WatchExam[]
}

/** Google'ning ochiq namuna videolari — demo uchun. */
const V = (name: string) =>
  `https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/${name}.mp4`

const sampleVideos = [
  'BigBuckBunny',
  'ElephantsDream',
  'ForBiggerBlazes',
  'ForBiggerEscapes',
  'ForBiggerFun',
  'ForBiggerJoyrides',
  'ForBiggerMeltdowns',
  'SubaruOutbackOnStreetAndDirt',
  'TearsOfSteel',
  'VolkswagenGTIReview',
]

const lessonDesc =
  'Ushbu darsda mavzu amaliy misollar bilan bosqichma-bosqich tushuntiriladi. Videoni ko‘rib chiqib, materiallar bo‘limidagi fayllar bilan mustahkamlashingiz mumkin.'

// Kirish moduli — dizayndagidek batafsil.
const kirishModule: WatchModule = {
  id: 'm-kirish',
  title: 'Kirish',
  duration: '30 daqiqa',
  lessons: [
    {
      id: 'l1',
      title: 'IT Live akademiyasi haqida',
      duration: '10 daqiqa',
      videoUrl: V('BigBuckBunny'),
      completed: true,
      description: lessonDesc,
      materials: [
        { id: 'f1', name: 'Kurs rejasi.pdf', size: '480 KB', url: '#' },
        { id: 'f2', name: 'Dastur o‘rnatish.pdf', size: '1.2 MB', url: '#' },
      ],
    },
    {
      id: 'l2',
      title: 'Frontend dasturlash nima?',
      duration: '10 daqiqa',
      videoUrl: V('ElephantsDream'),
      completed: true,
      description: lessonDesc,
      materials: [{ id: 'f3', name: 'Slaydlar.pdf', size: '2.4 MB', url: '#' }],
    },
    {
      id: 'l3',
      title: 'Nimadan boshlash kerak?',
      duration: '10 daqiqa',
      videoUrl: V('ForBiggerBlazes'),
      completed: false,
      description: lessonDesc,
      materials: [{ id: 'f4', name: 'roadmap.pdf', size: '860 KB', url: '#' }],
    },
  ],
}

// "React framework" modullari — dizayndagi ro'yxatga o'xshash.
const reactTopics: [string, string][] = [
  ['JSX va komponentlar', 'Props va State'],
  ['Hooks: useState', 'Hooks: useEffect'],
  ['Ro‘yxatlar va shartli render', 'Formalar bilan ishlash'],
  ['React Router', 'Context API'],
  ['API bilan ishlash', 'Custom hooklar'],
  ['Optimallashtirish', 'Loyihani deploy qilish'],
]

const reactModules: WatchModule[] = reactTopics.map((titles, i) => ({
  id: `m-react-${i + 1}`,
  title: 'React framework',
  duration: '2 soat 20 daqiqa',
  lessons: titles.map((tt, j) => ({
    id: `r${i + 1}-${j + 1}`,
    title: tt,
    duration: '1 soat 10 daqiqa',
    videoUrl: V(sampleVideos[(i * 2 + j) % sampleVideos.length]),
    completed: false,
    description: lessonDesc,
    materials: [],
  })),
}))

const frontendCourse: PurchasedCourse = {
  slug: 'frontend-react',
  backendName: 'Frontend dasturlash',
  backendId: 2,
  tech: 'react',
  title: 'Frontend dasturlash',
  category: 'Frontend',
  desc: 'HTML, CSS va JavaScript asoslaridan boshlab React’da to‘liq ilova yaratishgacha. Amaliy loyihalar bilan.',
  rating: 4.8,
  userRating: 4,
  mentor: {
    name: 'Oybek Safarov',
    role: 'Front-end Developer, Mentor',
    photo: mentorPhoto,
  },
  purchasedAt: '2026-07-20',
  price: '750 000 UZS',
  modules: [kirishModule, ...reactModules],
  // Savol-javob backendda saqlanmaydi — demo yozuvlar tozalandi.
  questions: [],
  tasks: [
    { id: 't1', title: '1-amaliy: HTML sahifa qurish', deadline: '25-iyul', status: 'Topshirilgan' },
    { id: 't2', title: '2-amaliy: CSS Flexbox layout', deadline: '28-iyul', status: 'Tekshirilmoqda' },
    { id: 't3', title: '3-amaliy: JavaScript funksiyalar', deadline: '2-avgust', status: 'Bajarilmagan' },
  ],
  exams: [
    { id: 'e1', title: '1-oraliq imtihon', date: '15-iyul', status: 'O‘tildi', score: '85/100' },
    { id: 'e2', title: '2-oraliq imtihon', date: '20-avgust', status: 'Kutilmoqda' },
  ],
}

/** Hozircha bitta sotib olingan kurs. */
const PURCHASED_COURSES: PurchasedCourse[] = [frontendCourse]

/** Test uchun kurs biriktirilgan foydalanuvchi telefoni. */
const PURCHASER_PHONE = '+998953864202'

/** Faqat raqamlarni qoldirib, oxirgi 9 ta raqam bo'yicha solishtiramiz. */
function samePhone(a: string | undefined | null, b: string) {
  const digits = (s: string) => s.replace(/\D/g, '').slice(-9)
  return Boolean(a) && digits(a as string) === digits(b)
}

/**
 * Foydalanuvchining sotib olgan kurslari (mock).
 * Test telefoni bilan kirgan foydalanuvchiga kurs biriktirilgan bo'ladi.
 * Contact noma'lum bo'lsa (demo holati) ham kurs ko'rsatiladi.
 */
export function getPurchasedCourses(contact?: string | null): PurchasedCourse[] {
  if (!contact || samePhone(contact, PURCHASER_PHONE)) return PURCHASED_COURSES
  return []
}

/**
 * Kursni topish — URL'da backend id'si (`/student/courses/2/watch`) yoki eski
 * slug (`frontend-react`) kelishi mumkin.
 */
export function getPurchasedCourse(key: string | undefined): PurchasedCourse | undefined {
  if (!key) return undefined
  return PURCHASED_COURSES.find((c) => String(c.backendId) === key || c.slug === key)
}

/**
 * Backend kursi uchun "bezak" ma'lumotlari (mentor, reyting, rang) — DB'da hali
 * yo'q. Telefon bo'yicha cheklovsiz: bu kurs ko'rinishini emas, tashqi
 * ko'rinishini beradi.
 */
export function getCourseTemplate(backendName: string): PurchasedCourse | undefined {
  return PURCHASED_COURSES.find((c) => c.backendName === backendName)
}

/** Kursdagi jami darslar soni. */
export function countLessons(course: PurchasedCourse): number {
  return course.modules.reduce((sum, m) => sum + m.lessons.length, 0)
}
