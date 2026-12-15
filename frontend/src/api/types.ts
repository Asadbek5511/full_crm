/** Backend Prisma modellariga mos tiplar. */

export type Role = 'TEACHER' | 'STUDENT' | 'ADMIN' | 'SUPERADMIN' | 'ASSISTANT'
export type Status = 'ACTIVE' | 'INACTIVE' | 'FREEZE' | 'COMPLETED'
export type PaymentStatus = 'PAID' | 'PENDING' | 'CANCELLED'
export type PaymentMethod = 'PAYME' | 'CLICK' | 'UZCARD' | 'CASH'
/** Backendda `RENDING` — imlo xatosi, lekin enum shunday nomlangan. */
export type HomeworkStatus = 'RENDING' | 'ACCEPTED' | 'REJECTED'
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE'
export type ReactionType = 'LIKE' | 'DISLIKE'
export type WeekDay =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY'

export type SessionUser = {
  id: number
  fullname: string
  email: string
  contact: string
  role: Role
  photo: string
}

export type AuthResponse = {
  success: boolean
  accessToken: string
  refreshToken: string
  user: SessionUser
}

export type User = {
  id: number
  fullname: string
  email: string
  contact: string
  address?: string
  photo?: string
  role?: Role
  status?: Status
  created_at?: string
}

/** Mentor — admin panelidagi profil maydonlari bilan. */
export type Teacher = User & {
  experience?: string | null
  profession?: string | null
  website?: string | null
  bio?: string | null
  facebook?: string | null
  telegram?: string | null
  linkedin?: string | null
  instagram?: string | null
  github?: string | null
  portfolio?: string | null
}

/**
 * `/public/teachers` — landing uchun mentor. Tokensiz ochilgani sababli
 * backend bu yerda email/telefon/manzil qaytarmaydi.
 */
export type PublicTeacher = {
  id: number
  fullname: string
  photo?: string | null
  profession?: string | null
  experience?: string | null
  bio?: string | null
  website?: string | null
  facebook?: string | null
  telegram?: string | null
  linkedin?: string | null
  instagram?: string | null
  github?: string | null
  portfolio?: string | null
}

/** Mentor formasi yuboradigan maydonlar. */
export type TeacherPayload = {
  fullname: string
  contact: string
  password?: string
  experience?: string
  profession?: string
  website?: string
  bio?: string
  facebook?: string
  telegram?: string
  linkedin?: string
  instagram?: string
  github?: string
  portfolio?: string
}
export type Assistant = User
export type Student = User

/** Dizayndagi "Darajasi" ustuni. */
export type CourseLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'

export const courseLevelLabels: Record<CourseLevel, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
}

export type Course = {
  id: number
  name: string
  description?: string
  /** Backend Prisma Decimal'ni satr sifatida qaytaradi, masalan "4500000". */
  price?: string
  duration_month?: number
  duration_hours?: number
  status?: Status
  categoryId?: number
  /** Kursni olib boradigan mentor. */
  teacherId?: number | null
  photo?: string
  created_at?: string
  category?: { id: number; name: string } | null
  teacher?: { id: number; fullname: string; photo?: string | null } | null
  /** Kursga biriktirilgan assistent. */
  assistantId?: number | null
  assistant?: { id: number; fullname: string; photo?: string | null } | null
  /** Tanishtiruv videosi (fayl nomi). */
  intro_video?: string | null
  level?: CourseLevel
  /** Backend bo'limlar sonini shu ko'rinishda qaytaradi. */
  _count?: { sections: number }
}

/** `/public/courses/:id` — dastur (bo'limlar va darslar) bilan birga keladi. */
export type PublicCourse = Course & {
  category?: { id: number; name: string } | null
  sections: PublicSection[]
  lessons_count: number
}

export type PublicSection = {
  id: number
  name: string
  position: number
  courseId: number
  lessons: { id: number; title: string; duration_minutes: number }[]
  lessons_count: number
  duration_minutes: number
}

export type Category = {
  id: number
  name: string
  description?: string
  status?: Status
}

export type Section = {
  id: number
  name: string
  position?: number
  courseId: number
  status?: Status
}

/** Guruhga biriktirilgan mentor / assistent — ro'yxatda faqat nomi kerak. */
export type GroupMember = {
  id: number
  fullname: string
}

export type Group = {
  id: number
  name: string
  courseId?: number
  roomId?: number
  userId?: number
  status?: Status
  week_days?: WeekDay[]
  start_time?: string
  start_date?: string
  created_at?: string
  /** Backend guruh bilan birga kurs, xona va biriktirilganlarni ham qaytaradi. */
  course?: { id: number; name: string } | null
  room?: { id: number; name: string } | null
  teachers?: GroupMember[]
  assistants?: GroupMember[]
  students?: GroupMember[]
  students_count?: number
  lessons_count?: number
}

export type Room = {
  id: number
  name: string
  capacity?: number
  status?: Status
}

export type Lesson = {
  id: number
  topic: string
  groupId?: number
  teacherId?: number
  sectionId?: number
  created_at?: string
}

export type Homework = {
  id: number
  description: string
  /** Uyga vazifa videosi (dars videosi emas). */
  video?: string | null
  lessonId?: number
  teacherId?: number
  created_at?: string
}

export type Payment = {
  id: number
  studentId: number
  courseId: number
  /** Decimal — satr ko'rinishida keladi. */
  amount: string
  status: PaymentStatus
  method?: PaymentMethod | null
  transaction_id?: string | null
  paid_at?: string | null
  created_at?: string
  student?: Pick<User, 'id' | 'fullname' | 'email' | 'contact'>
  course?: Pick<Course, 'id' | 'name'>
}

export type Certificate = {
  id: number
  studentId: number
  courseId: number
  number: string
  issued_at?: string
  created_at?: string
  student?: Pick<User, 'id' | 'fullname' | 'email'>
  course?: Pick<Course, 'id' | 'name'>
}

/** Sertifikatni ochiq tekshirish natijasi. */
export type CertificateCheck = {
  valid: boolean
  certificate: {
    id: number
    number: string
    issued_at: string
    student: { id: number; fullname: string }
    course: { id: number; name: string; duration_hours?: number }
  } | null
}

/** Guruh darsiga qo'yilgan baho (mentor tomonidan). */
export type Rating = {
  id: number
  lessonId: number
  teacherId: number
  studentId: number
  grade: number
  description: string
  created_at?: string
  student?: Pick<User, 'id' | 'fullname' | 'email'>
  teacher?: Pick<User, 'id' | 'fullname'>
  lesson?: { id: number; topic: string }
}

/** Uy vazifasi natijasi — `/results`. */
export type Result = {
  id: number
  grade: number
  description: string
  homeworkStatus: HomeworkStatus
  created_at?: string
  teacher?: Pick<User, 'id' | 'fullname'> | null
  homeworkResponseStudent?: {
    id: number
    description: string
    file?: string | null
    student?: Pick<User, 'id' | 'fullname' | 'email'>
    homework?: {
      id: number
      description: string
      lesson?: {
        id: number
        topic: string
        group?: { id: number; name: string; course?: { id: number; name: string } }
      }
    }
  }
}

/** Kurs sahifasidagi izoh. */
export type Comment = {
  id: number
  courseId: number
  studentId: number
  parentId: number | null
  text: string
  created_at: string
  likes: number
  dislikes: number
  student?: { id: number; fullname: string; photo?: string | null }
  course?: { id: number; name: string }
  replies?: Comment[]
}

/** Test savoli — o'quvchiga `is_correct` bermaydi. */
export type ExamQuestion = {
  id: number
  text: string
  options: { id: number; text: string; is_correct?: boolean }[]
}

export type ExamSection = {
  sectionId: number
  name: string
  questions_count: number
  questions: ExamQuestion[]
  my_result: {
    correct_count: number
    incorrect_count: number
    passed: boolean
    updated_at: string
  } | null
}

export type TestResult = {
  id: number
  studentId: number
  sectionId: number
  correct_count: number
  incorrect_count: number
  passed: boolean
  time_spent_seconds: number
  created_at?: string
  student?: Pick<User, 'id' | 'fullname' | 'email'>
  section?: { id: number; name: string; course?: { id: number; name: string } }
}

export type StatsOverview = {
  admins: number
  mentors: number
  assistants: number
  students: number
  courses: number
  groups: number
  paidPayments: number
}

export type UploadedFile = {
  filename: string
  url: string
  originalname: string
  mimetype: string
  size: number
}
