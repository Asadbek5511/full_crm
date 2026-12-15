import { api, unwrap, type ApiEnvelope, type ApiMessage } from './client'
import type {
  Assistant,
  AuthResponse,
  Category,
  Certificate,
  CertificateCheck,
  Comment,
  Course,
  ExamSection,
  Group,
  Homework,
  Lesson,
  Payment,
  PaymentMethod,
  PublicCourse,
  PublicTeacher,
  Rating,
  ReactionType,
  Result,
  Role,
  Room,
  Status,
  Section,
  StatsOverview,
  Student,
  Teacher,
  TeacherPayload,
  TestResult,
  UploadedFile,
  User,
  WeekDay,
} from './types'

export * from './types'
export { api, apiErrorMessage, fileUrl, API_URL, FILES_URL } from './client'

/** Har bir resurs uchun bir xil CRUD to'plami — backend `{success,data}` qaytaradi. */
function crud<T, C = Partial<T>, U = Partial<T>>(path: string) {
  return {
    list: () => unwrap<T[]>(api.get<ApiEnvelope<T[]>>(path)),
    get: (id: number | string) => unwrap<T>(api.get<ApiEnvelope<T>>(`${path}/${id}`)),
    create: (body: C) => api.post<ApiMessage>(path, body).then((r) => r.data),
    update: (id: number | string, body: U) =>
      api.patch<ApiMessage>(`${path}/${id}`, body).then((r) => r.data),
    remove: (id: number | string) =>
      api.delete<ApiMessage>(`${path}/${id}`).then((r) => r.data),
  }
}

/* ------------------------------- auth ------------------------------- */

export type LoginPayload = { contact: string; password: string }
export type RegisterPayload = {
  fullname: string
  email: string
  contact: string
  password: string
  address?: string
}

export const authApi = {
  register: (body: RegisterPayload) =>
    api.post<AuthResponse>('/auth/register', body).then((r) => r.data),
  /** Panel bo'yicha kirish — backendda har rol uchun alohida endpoint bor. */
  loginUser: (body: LoginPayload) =>
    api.post<AuthResponse>('/auth/user', body).then((r) => r.data),
  loginTeacher: (body: LoginPayload) =>
    api.post<AuthResponse>('/auth/teacher', body).then((r) => r.data),
  loginStudent: (body: LoginPayload) =>
    api.post<AuthResponse>('/auth/student', body).then((r) => r.data),
  loginAssistant: (body: LoginPayload) =>
    api.post<AuthResponse>('/auth/assistant', body).then((r) => r.data),
  sendOtp: (body: { contact: string }) =>
    api.post<ApiMessage>('/verification/send-otp', body).then((r) => r.data),

  /* ---- parolsiz oqim: kursni sotib olish oynasi shundan foydalanadi ---- */

  /** Kodni yuboradi; `exists` — raqam allaqachon ro'yxatdan o'tganini bildiradi. */
  otpSend: (contact: string) =>
    unwrap<{ exists: boolean }>(
      api.post<ApiEnvelope<{ exists: boolean }>>('/auth/otp/send', { contact }),
    ),
  /**
   * Kodni tekshiradi. Mavjud o'quvchiga sessiya qaytadi,
   * yangisiga esa `needs_profile: true` — ism-familiya so'raladi.
   */
  otpVerify: (contact: string, otp: string) =>
    api
      .post<AuthResponse & { needs_profile: boolean }>('/auth/otp/verify', { contact, otp })
      .then((r) => r.data),
  /** Ism-familiya bilan yangi o'quvchini yakunlaydi va sessiya beradi. */
  otpComplete: (body: { contact: string; firstname: string; lastname: string }) =>
    api.post<AuthResponse>('/auth/otp/complete', body).then((r) => r.data),
}

/* ------------------------------ public ------------------------------ */

export const publicApi = {
  courses: () => unwrap<Course[]>(api.get<ApiEnvelope<Course[]>>('/public/courses')),
  /** Kurs + dastur (bo'limlar va dars sarlavhalari) — tokensiz ochiladi. */
  course: (id: number | string) =>
    unwrap<PublicCourse>(api.get<ApiEnvelope<PublicCourse>>(`/public/courses/${id}`)),
  teachers: () =>
    unwrap<PublicTeacher[]>(api.get<ApiEnvelope<PublicTeacher[]>>('/public/teachers')),
  categories: () => unwrap<Category[]>(api.get<ApiEnvelope<Category[]>>('/public/categories')),
}

/* ----------------------------- resurslar ---------------------------- */

export const usersApi = crud<User>('/users')
export const teachersApi = crud<Teacher, TeacherPayload, Partial<TeacherPayload>>('/teachers')
export const studentsApi = crud<Student>('/students')
export const assistantsApi = crud<Assistant>('/assistants')
export const coursesApi = crud<Course>('/courses')
export const categoriesApi = crud<Category>('/categories')
export const sectionsApi = crud<Section>('/sections')
/** Guruhga mentor/assistent biriktirish — berilgan ro'yxat eskisini almashtiradi. */
export type GroupAssignPayload = {
  teachers?: number[]
  assistants?: number[]
  students?: number[]
}

/** Guruh yaratish — backenddagi `CreateGroupDto` bilan bir xil maydonlar. */
export type GroupPayload = GroupAssignPayload & {
  name: string
  week_days: WeekDay[]
  /** `HH:mm` — xona bandligi shu vaqtdan hisoblanadi. */
  start_time: string
  /** `YYYY-MM-DD`. */
  start_date: string
  courseId: number
  roomId: number
}

export const groupsApi = crud<Group, GroupPayload, Partial<GroupPayload>>('/groups')
export const roomsApi = crud<Room>('/rooms')
export const paymentsApi = {
  ...crud<Payment>('/payments'),
  /** Bitta o'quvchining to'lovlari — «Student haqida» oynasi shuni sanaydi. */
  byStudent: (studentId: number | string) =>
    unwrap<Payment[]>(api.get<ApiEnvelope<Payment[]>>(`/payments?studentId=${studentId}`)),
}
export const ratingsApi = crud<Rating>('/ratings')

export const certificatesApi = {
  list: () => unwrap<Certificate[]>(api.get<ApiEnvelope<Certificate[]>>('/certificates')),
  get: (id: number | string) =>
    unwrap<Certificate>(api.get<ApiEnvelope<Certificate>>(`/certificates/${id}`)),
  create: (body: { studentId: number; courseId: number; number?: string }) =>
    api.post<ApiMessage>('/certificates', body).then((r) => r.data),
  remove: (id: number | string) =>
    api.delete<ApiMessage>(`/certificates/${id}`).then((r) => r.data),
  /** O'quvchining o'z sertifikatlari. */
  my: () => unwrap<Certificate[]>(api.get<ApiEnvelope<Certificate[]>>('/certificates/my')),
  /** Ochiq tekshiruv — token talab qilinmaydi. */
  verify: (number: string) =>
    unwrap<CertificateCheck>(
      api.get<ApiEnvelope<CertificateCheck>>(`/certificates/verify/${number}`),
    ),
}

export const resultsApi = {
  list: () => unwrap<Result[]>(api.get<ApiEnvelope<Result[]>>('/results')),
  get: (id: number | string) => unwrap<Result>(api.get<ApiEnvelope<Result>>(`/results/${id}`)),
}

/* ------------------------------ izohlar ----------------------------- */

export const commentsApi = {
  /** Kurs izohlari — ochiq. `courseId` berilsa javoblari bilan keladi. */
  byCourse: (courseId: number | string) =>
    unwrap<Comment[]>(api.get<ApiEnvelope<Comment[]>>('/comments', { params: { courseId } })),
  /** Admin moderatsiya jadvali. */
  list: (search?: string) =>
    unwrap<Comment[]>(
      api.get<ApiEnvelope<Comment[]>>('/comments', { params: search ? { search } : {} }),
    ),
  create: (body: { courseId: number; text: string; parentId?: number }) =>
    api.post<ApiMessage>('/comments', body).then((r) => r.data),
  update: (id: number | string, text: string) =>
    api.patch<ApiMessage>(`/comments/${id}`, { text }).then((r) => r.data),
  remove: (id: number | string) =>
    api.delete<ApiMessage>(`/comments/${id}`).then((r) => r.data),
  react: (id: number | string, type: ReactionType) =>
    unwrap<{ commentId: number; likes: number; dislikes: number; my_reaction: ReactionType | null }>(
      api.post(`/comments/${id}/react`, { type }),
    ),
}

/* ---------------------------- sevimlilar ---------------------------- */

export const favoritesApi = {
  list: () => unwrap<Course[]>(api.get<ApiEnvelope<Course[]>>('/favorites')),
  toggle: (courseId: number | string) =>
    unwrap<{ courseId: number; favorited: boolean }>(api.post(`/favorites/${courseId}`)),
}

/* ------------------------------ testlar ----------------------------- */

export const examsApi = {
  /** Bo'lim imtihoni — o'quvchiga to'g'ri javoblar ko'rinmaydi. */
  section: (sectionId: number | string) =>
    unwrap<ExamSection>(api.get<ApiEnvelope<ExamSection>>(`/exams/sections/${sectionId}`)),
  submit: (
    sectionId: number | string,
    answers: { questionId: number; optionId: number }[],
    timeSpentSeconds = 0,
  ) =>
    unwrap<TestResult & { questions_count: number; percent: number }>(
      api.post(`/exams/sections/${sectionId}/submit`, {
        answers,
        time_spent_seconds: timeSpentSeconds,
      }),
    ),
  results: (search?: string) =>
    unwrap<TestResult[]>(
      api.get<ApiEnvelope<TestResult[]>>('/exams/results', {
        params: search ? { search } : {},
      }),
    ),
}

/* --------------------------- kurs sotib olish ------------------------ */

export const purchaseApi = {
  /** O'quvchining o'z to'lovlari tarixi. */
  my: () => unwrap<Payment[]>(api.get<ApiEnvelope<Payment[]>>('/purchase/my')),
  /** To'lovni boshlaydi. Payme/Click uchun `payment_url` qaytadi. */
  initiate: (courseId: number | string, method: PaymentMethod) =>
    unwrap<Payment & { payment_url: string | null; needs_otp: boolean }>(
      api.post(`/purchase/courses/${courseId}`, { method }),
    ),
  /** UZCARD uchun SMS kodi kerak, Payme/Click uchun shart emas. */
  confirm: (paymentId: number | string, otp?: string) =>
    unwrap<Payment>(api.post(`/purchase/${paymentId}/confirm`, otp ? { otp } : {})),
}

export const statsApi = {
  overview: () => unwrap<StatsOverview>(api.get<ApiEnvelope<StatsOverview>>('/stats/overview')),
}

/* --------------------- guruhga bog'liq resurslar -------------------- */

export const lessonsApi = {
  byGroup: (groupId: number | string) =>
    unwrap<Lesson[]>(api.get<ApiEnvelope<Lesson[]>>(`/lessons/${groupId}/all`)),
  create: (groupId: number | string, body: Partial<Lesson>) =>
    api.post<ApiMessage>(`/lessons/${groupId}`, body).then((r) => r.data),
  /** Mavzuni o'zgartirish — mentor faqat o'z guruhi darsini tahrirlaydi. */
  update: (id: number | string, body: { topic: string }) =>
    api.patch<ApiMessage>(`/lessons/${id}`, body).then((r) => r.data),
  remove: (id: number | string) =>
    api.delete<ApiMessage>(`/lessons/${id}`).then((r) => r.data),
  /** Darsga video biriktirish — fayl bitta multipart so'rovda ketadi. */
  addVideo: (id: number | string, video: File) => {
    const body = new FormData()
    body.append('video', video)

    return api
      .post<ApiMessage>(`/lessons/${id}/video`, body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },
  removeVideo: (videoId: number | string) =>
    api.delete<ApiMessage>(`/lessons/videos/${videoId}`).then((r) => r.data),
}

/** Darsga biriktirilgan video (dars videosi — uy vazifasi videosi emas). */
export type LessonVideo = {
  id: number
  name: string
  file: string
  size: number
}

export const homeworksApi = {
  byGroup: (groupId: number | string) =>
    unwrap<Homework[]>(api.get<ApiEnvelope<Homework[]>>(`/homeworks/group/${groupId}`)),
  create: (groupId: number | string, body: FormData) =>
    api
      .post<ApiMessage>(`/homeworks/group/${groupId}`, body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
}

export const attendanceApi = {
  days: (groupId: number | string) =>
    unwrap<unknown[]>(api.get<ApiEnvelope<unknown[]>>(`/attendance/groups/${groupId}/attendance/days`)),
  mark: (groupId: number | string, lessonId: number | string, body: unknown) =>
    api
      .post<ApiMessage>(`/attendance/groups/${groupId}/attendance/lessons/${lessonId}`, body)
      .then((r) => r.data),
}

export const studentGroupApi = {
  /** Backend bir so'rovda bir nechta o'quvchini qabul qiladi. */
  add: (body: { studentIds: number[]; groupId: number }) =>
    api.post<ApiMessage>('/student-group', body).then((r) => r.data),
}

export const teacherGroupApi = {
  add: (body: { teacherId: number; groupId: number }) =>
    api.post<ApiMessage>('/teacher-group', body).then((r) => r.data),
}

/** `/students/my/group` guruh + kurs + mentorlarni birga qaytaradi. */
export type MyGroup = {
  id: number
  name: string
  start_date?: string
  start_time?: string
  week_days?: string[]
  course?: { id: number; name: string; duration_hours?: number }
  teachers?: { fullname: string }[]
}

/** `/students/my/courses` — to'lovi PAID bo'lgan (sotib olingan) kurslar. */
export type MyCourse = {
  id: number
  name: string
  description?: string
  photo?: string
  price: string
  duration_hours?: number
  duration_month?: number
  sections_count?: number
  /** Kursni olib boradigan mentor — bazadagi bog'lanishdan keladi. */
  teacher?: { id: number; fullname: string; photo?: string | null } | null
  /** Darslarga qo'yilgan baholarning o'rtachasi; baho bo'lmasa `null`. */
  rating?: number | null
  /** Guruh orqali ochilgan kursda `null` bo'ladi. */
  purchase?: { id: number; amount: string; paid_at?: string } | null
}

/**
 * `/students/group/:id/lessons` — dars va shu darsdagi uy vazifasining
 * o'quvchi uchun holati (backend matn ko'rinishida qaytaradi).
 */
export type StudentLesson = {
  id: number
  topic: string
  lesson_date: string
  homework_date: string | null
  /** Darsga biriktirilgan dars videolari soni. */
  video_count: number
  videos: LessonVideo[]
  /** Uyga vazifa — matni va ustoz yuklagan videosi. */
  homework: { id: number; description: string; video: string | null } | null
  homeworkStatus: 'Bajarilmagan' | 'Kutayotgan' | 'Qabul qilingan' | 'Qaytarilgan'
}

/** `/students/my/profile` — o'quvchining o'z profili. */
export type StudentProfile = {
  id: number
  fullname: string
  email: string
  contact: string
  address?: string
  photo?: string
  role: Role
  status?: Status
  created_at?: string
  notify_lessons: boolean
  notify_homework: boolean
  notify_grades: boolean
  groups: { id: number; name: string; course?: { id: number; name: string } | null }[]
  courses_count: number
  certificates_count: number
}

export type StudentProfilePatch = {
  fullname?: string
  address?: string
  photo?: string
  notify_lessons?: boolean
  notify_homework?: boolean
  notify_grades?: boolean
}

export const studentSelfApi = {
  /** Yangi o'quvchida bo'sh massiv qaytadi. */
  myGroups: () => unwrap<MyGroup[]>(api.get<ApiEnvelope<MyGroup[]>>('/students/my/group')),
  /** Sotib olingan kurslar — "Mening kurslarim" shu ma'lumotdan foydalanadi. */
  myCourses: () => unwrap<MyCourse[]>(api.get<ApiEnvelope<MyCourse[]>>('/students/my/courses')),
  groupLessons: (groupId: number | string) =>
    unwrap<StudentLesson[]>(
      api.get<ApiEnvelope<StudentLesson[]>>(`/students/group/${groupId}/lessons`),
    ),
  byGroup: (groupId: number | string) =>
    unwrap<Student[]>(api.get<ApiEnvelope<Student[]>>(`/students/group/${groupId}`)),
  submitHomework: (lessonId: number | string, homeworkId: number | string, body: FormData) =>
    api
      .post<ApiMessage>(`/students/lesson/${lessonId}/homework/${homeworkId}`, body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),

  /** Profil — guruhlari, kurslar va sertifikatlar soni bilan. */
  profile: () =>
    unwrap<StudentProfile>(api.get<ApiEnvelope<StudentProfile>>('/students/my/profile')),
  updateProfile: (body: StudentProfilePatch) =>
    unwrap<StudentProfile>(api.patch<ApiEnvelope<StudentProfile>>('/students/my/profile', body)),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    api.patch<ApiMessage>('/students/my/password', body).then((r) => r.data),
}

/* ------------------------------ mentor ------------------------------ */

export type MentorOverview = {
  groups: number
  students: number
  lessons: number
  pending_homeworks: number
}

export type MentorGroup = {
  id: number
  name: string
  week_days?: string[]
  start_time?: string
  start_date?: string
  status?: string
  course?: { id: number; name: string } | null
  room?: string | null
  students_count: number
  lessons_count: number
}

export type MentorStudent = {
  id: number
  fullname: string
  email?: string
  contact?: string
  photo?: string
  status?: string
  group?: { id: number; name: string }
  /** Guruh bo'yicha so'ralganda keladi. */
  lessons_count?: number
  attended?: number
  attendance_percent?: number
}

export type MentorLesson = {
  id: number
  topic: string
  created_at: string
  group: { id: number; name: string; course?: string | null }
  homework_count: number
  attendance_count: number
  videos: LessonVideo[]
}

export type HomeworkReviewItem = {
  id: number
  description: string
  file?: string | null
  status: 'RENDING' | 'ACCEPTED' | 'REJECTED'
  created_at: string
  student: { id: number; fullname: string; email?: string; photo?: string }
  homework: {
    id: number
    description: string
    lesson: { id: number; topic: string; group: { id: number; name: string } }
  }
  result: { id: number; grade: number; description: string; homeworkStatus: string } | null
}

export type AttendanceStatus = 'PRESENT' | 'LATE' | 'ABSENT'
export type AttendanceMark = { studentId: number; status: AttendanceStatus }

export type MentorProfile = {
  id: number
  fullname: string
  email: string
  contact: string
  address?: string
  photo?: string
  status?: string
  created_at?: string
  groups_count: number
}

export const mentorApi = {
  overview: () =>
    unwrap<MentorOverview>(api.get<ApiEnvelope<MentorOverview>>('/mentor/overview')),
  groups: () => unwrap<MentorGroup[]>(api.get<ApiEnvelope<MentorGroup[]>>('/mentor/groups')),
  groupStudents: (groupId: number | string) =>
    unwrap<MentorStudent[]>(
      api.get<ApiEnvelope<MentorStudent[]>>(`/mentor/groups/${groupId}/students`),
    ),
  students: () =>
    unwrap<MentorStudent[]>(api.get<ApiEnvelope<MentorStudent[]>>('/mentor/students')),
  lessons: () => unwrap<MentorLesson[]>(api.get<ApiEnvelope<MentorLesson[]>>('/mentor/lessons')),
  /** Dars yaratish — mavjud `lessons` moduli (TEACHER ruxsati bor). */
  createLesson: (groupId: number | string, topic: string) =>
    api.post<ApiMessage>(`/lessons/${groupId}`, { topic }).then((r) => r.data),
  homeworkResponses: () =>
    unwrap<HomeworkReviewItem[]>(
      api.get<ApiEnvelope<HomeworkReviewItem[]>>('/mentor/homework-responses'),
    ),
  gradeHomework: (
    responseId: number | string,
    body: { grade: number; description: string; status: 'ACCEPTED' | 'REJECTED' },
  ) =>
    api.post<ApiMessage>(`/mentor/homework-responses/${responseId}/grade`, body).then((r) => r.data),
  lessonAttendance: (groupId: number | string, lessonId: number | string) =>
    unwrap<AttendanceMark[]>(
      api.get<ApiEnvelope<AttendanceMark[]>>(
        `/mentor/groups/${groupId}/lessons/${lessonId}/attendance`,
      ),
    ),
  saveAttendance: (groupId: number | string, lessonId: number | string, marks: AttendanceMark[]) =>
    api
      .put<ApiMessage>(`/mentor/groups/${groupId}/lessons/${lessonId}/attendance`, { marks })
      .then((r) => r.data),
  profile: () => unwrap<MentorProfile>(api.get<ApiEnvelope<MentorProfile>>('/mentor/profile')),
  updateProfile: (body: { fullname?: string; address?: string; photo?: string }) =>
    api.patch<ApiMessage>('/mentor/profile', body).then((r) => r.data),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    api.patch<ApiMessage>('/mentor/password', body).then((r) => r.data),
}

/* --------------------------- kurs kontenti --------------------------- */

export type CourseMaterial = {
  id: number
  name: string
  file: string
  size?: string | null
}

/** `Section` ichidagi video dars — kursni tomosha qilish sahifasi shundan. */
export type CourseContentLesson = {
  id: number
  title: string
  description?: string | null
  video_url: string
  poster?: string | null
  duration_minutes: number
  position: number
  materials: CourseMaterial[]
  /** O'quvchining o'zi bergan bahosi (baholamagan bo'lsa `null`). */
  my_grade: number | null
  avg_grade: number | null
  rating_count: number
}

/** Kurs bo'limi = modul. */
export type CourseContentSection = {
  id: number
  name: string
  position: number
  duration_minutes: number
  lessons: CourseContentLesson[]
}

export type CourseContent = {
  id: number
  name: string
  description?: string | null
  photo?: string | null
  lessons_count: number
  sections: CourseContentSection[]
}

export type LessonRatingResult = {
  lessonId: number
  my_grade: number
  avg_grade: number | null
  rating_count: number
}

export const courseContentApi = {
  /** Sotib olingan kursning modullari va darslari. */
  get: (courseId: number | string) =>
    unwrap<CourseContent>(api.get<ApiEnvelope<CourseContent>>(`/course-content/${courseId}`)),
  /** Darsga baho qo'yish — takroriy chaqiruvda avvalgi baho yangilanadi. */
  rateLesson: (lessonId: number | string, grade: number, comment?: string) =>
    unwrap<LessonRatingResult>(
      api.put<ApiEnvelope<LessonRatingResult>>(`/course-content/lessons/${lessonId}/rating`, {
        grade,
        ...(comment ? { comment } : {}),
      }),
    ),
}

/* --------------------------- o'z profilim --------------------------- */

/** Administratorning o'z profili — `/users/my/profile`. */
export type AdminProfile = {
  id: number
  fullname: string
  email: string
  contact: string
  address?: string
  photo?: string
  role: Role
  status?: Status
  created_at?: string
  groups_count: number
  lessons_count: number
}

export const adminSelfApi = {
  profile: () => unwrap<AdminProfile>(api.get<ApiEnvelope<AdminProfile>>('/users/my/profile')),
  updateProfile: (body: { fullname?: string; address?: string; photo?: string }) =>
    unwrap<AdminProfile>(api.patch<ApiEnvelope<AdminProfile>>('/users/my/profile', body)),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    api.patch<ApiMessage>('/users/my/password', body).then((r) => r.data),
}

/**
 * Rolga qarab profil rasmini yangilaydi — har panel o'z endpointiga yozadi,
 * chaqiruvchi rolni bilishi shart emas.
 */
export async function updateMyPhoto(role: Role | undefined, photo: string) {
  if (role === 'STUDENT') {
    const data = await studentSelfApi.updateProfile({ photo })
    return data.photo ?? ''
  }

  if (role === 'TEACHER' || role === 'ASSISTANT') {
    await mentorApi.updateProfile({ photo })
    return photo
  }

  const data = await adminSelfApi.updateProfile({ photo })
  return data.photo ?? ''
}

/* ------------------------------ upload ------------------------------ */

function toFormData(file: File, field = 'file') {
  const form = new FormData()
  form.append(field, file)
  return form
}

export const uploadApi = {
  file: (file: File) =>
    unwrap<UploadedFile>(
      api.post<ApiEnvelope<UploadedFile>>('/upload', toFormData(file), {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    ),
  image: (file: File) =>
    unwrap<UploadedFile>(
      api.post<ApiEnvelope<UploadedFile>>('/upload/image', toFormData(file), {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    ),
  many: (files: File[]) => {
    const form = new FormData()
    files.forEach((f) => form.append('files', f))
    return unwrap<UploadedFile[]>(
      api.post<ApiEnvelope<UploadedFile[]>>('/upload/many', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    )
  },
  remove: (filename: string) =>
    api.delete<ApiMessage>(`/upload/${filename}`).then((r) => r.data),
}
