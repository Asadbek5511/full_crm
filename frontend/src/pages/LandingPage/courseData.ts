import type { TechKey } from './components/techData'

export type Lesson = { title: string; duration: string }
export type Section = { title: string; lessons: Lesson[] }
export type CourseComment = { author: string; text: string; likes: number }

export type Mentor = {
  name: string
  role: string
  rating: number
  students: number
  courses: number
  views: number
}

export type Course = {
  slug: string
  tech: TechKey
  title: string
  category: string
  desc: string
  rating: number
  /** Landing kartasidagi narx */
  price: string
  /** Kurs sahifasidagi to‘liq narx */
  fullPrice: string
  duration: string
  views: string
  level: string
  mentor: Mentor
  sections: Section[]
  comments: CourseComment[]
}

const defaultMentor: Mentor = {
  name: 'Oybek Safarov',
  role: 'Front-end Developer, Designer',
  rating: 4.6,
  students: 100,
  courses: 2,
  views: 245,
}

/** Barcha kurslar uchun umumiy dastur — backend ulangach kurs bo‘yicha almashadi. */
const defaultSections: Section[] = [
  {
    title: 'Introduction',
    lessons: [
      { title: 'What You’ll Get From Taking this Course', duration: '9m 34s' },
      { title: 'An Overview of Web Development and React', duration: '9m 34s' },
      { title: 'Course Repo and Software Installations', duration: '9m 34s' },
    ],
  },
  {
    title: 'Understanding React Native Fundamentals',
    lessons: [
      { title: 'Components, Props and State', duration: '12m 10s' },
      { title: 'Styling and Flexbox layout', duration: '14m 02s' },
    ],
  },
  {
    title: 'Adding Stack and Bottom Tab Navigator to our react native project',
    lessons: [
      { title: 'Installing React Navigation', duration: '8m 45s' },
      { title: 'Stack va Tab navigatorlarni sozlash', duration: '15m 20s' },
    ],
  },
  {
    title: 'Overview of React Hooks',
    lessons: [
      { title: 'useState va useEffect', duration: '16m 08s' },
      { title: 'Custom hook yozish', duration: '11m 55s' },
    ],
  },
  {
    title: 'Project',
    lessons: [
      { title: 'Loyiha strukturasi', duration: '10m 30s' },
      { title: 'API bilan ishlash', duration: '18m 12s' },
    ],
  },
  {
    title: 'Conclusion',
    lessons: [{ title: 'Yakuniy so‘z va keyingi qadamlar', duration: '6m 40s' }],
  },
]

const defaultComments: CourseComment[] = [
  {
    author: 'Xurshid Istamov',
    text: 'Assalomu aleykum. Jonli efir yaxshi bo’lyapti. Faqat ovoz yaxshi eshitilmayapti!',
    likes: 125,
  },
  {
    author: 'Nodira Karimova',
    text: 'Kurs juda tushunarli, ayniqsa amaliy qismlari zo’r. Rahmat!',
    likes: 48,
  },
]

const sharedDesc =
  'SMM sohasini 0 dan o’rganing va faoliyatingizni eng yaxshi kompaniyada olib boring'

export const courses: Course[] = [
  {
    slug: 'php-laravel',
    tech: 'php',
    title: 'PHP, Laravel',
    category: 'Backend',
    desc: sharedDesc,
    rating: 4.5,
    price: '250 000 UZS',
    fullPrice: '750 000 UZS',
    duration: '20 soat 56 daqiqa',
    views: '255 marta ko’rildi',
    level: 'Beginner',
    mentor: defaultMentor,
    sections: defaultSections,
    comments: defaultComments,
  },
  {
    slug: 'react-js',
    tech: 'react',
    title: 'Frontend dasturlash',
    category: 'Frontend',
    desc: 'Asosiy tushunchalarning mustahkam poydevoriga ega bo’ling va qiziqarli va foydali ilovalar yarating!',
    rating: 4.5,
    price: '250 000 UZS',
    fullPrice: '750 000 UZS',
    duration: '20 soat 56 daqiqa',
    views: '255 marta ko’rildi',
    level: 'Beginner',
    mentor: defaultMentor,
    sections: defaultSections,
    comments: defaultComments,
  },
  {
    slug: 'cpp',
    tech: 'cpp',
    title: 'C++',
    category: 'Boshqalar',
    desc: sharedDesc,
    rating: 4.5,
    price: '250 000 UZS',
    fullPrice: '750 000 UZS',
    duration: '18 soat 20 daqiqa',
    views: '182 marta ko’rildi',
    level: 'Beginner',
    mentor: defaultMentor,
    sections: defaultSections,
    comments: defaultComments,
  },
  {
    slug: 'go',
    tech: 'go',
    title: 'Go',
    category: 'Backend',
    desc: sharedDesc,
    rating: 4.5,
    price: '250 000 UZS',
    fullPrice: '750 000 UZS',
    duration: '16 soat 45 daqiqa',
    views: '134 marta ko’rildi',
    level: 'Beginner',
    mentor: defaultMentor,
    sections: defaultSections,
    comments: defaultComments,
  },
]

export function getCourseBySlug(slug: string | undefined) {
  return courses.find((c) => c.slug === slug)
}
