import { lazy, Suspense, type ComponentType } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import PageLoader from './components/PageLoader'
import PublicLayout from './pages/layouts/PublicLayout'
import AuthLayout from './pages/layouts/AuthLayout'
import AdminLayout from './pages/layouts/AdminLayout'
import MentorLayout from './pages/layouts/MentorLayout'
import StudentLayout from './pages/layouts/StudentLayout'
import CourseWatchLayout from './pages/layouts/CourseWatchLayout'

const LandingPage = lazy(() => import('./pages/LandingPage/LandingPage'))
const CoursesPage = lazy(() => import('./pages/LandingPage/CoursesPage'))
const CourseDetailPage = lazy(() => import('./pages/LandingPage/CourseDetailPage'))
const AboutPage = lazy(() => import('./pages/LandingPage/AboutPage'))
const ContactPage = lazy(() => import('./pages/LandingPage/ContactPage'))
const CertificatePage = lazy(() => import('./pages/CertificatePage'))

const LoginPage = lazy(() => import('./pages/Auth/LoginPage'))
const RegisterPage = lazy(() => import('./pages/Auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('./pages/Auth/ForgotPasswordPage'))
const VerifyCodePage = lazy(() => import('./pages/Auth/VerifyCodePage'))
const ResetPasswordPage = lazy(() => import('./pages/Auth/ResetPasswordPage'))

const AdminDashboardPage = lazy(() => import('./pages/Admin/AdminDashboardPage'))
const ProfileAdminPage = lazy(() => import('./pages/Admin/ProfileAdminPage'))
const StudentsAdminPage = lazy(() => import('./pages/Admin/StudentsAdminPage'))
const CoursesAdminPage = lazy(() => import('./pages/Admin/CoursesAdminPage'))
const PaymentsAdminPage = lazy(() => import('./pages/Admin/PaymentsAdminPage'))
const AdministratorsAdminPage = lazy(() => import('./pages/Admin/AdministratorsAdminPage'))
const MentorsAdminPage = lazy(() => import('./pages/Admin/MentorsAdminPage'))
const MentorCoursesPage = lazy(() => import('./pages/Admin/MentorCoursesPage'))
const AssistantsAdminPage = lazy(() => import('./pages/Admin/AssistantsAdminPage'))
const CategoriesAdminPage = lazy(() => import('./pages/Admin/CategoriesAdminPage'))
const SectionsAdminPage = lazy(() => import('./pages/Admin/SectionsAdminPage'))
const LessonsAdminPage = lazy(() => import('./pages/Admin/LessonsAdminPage'))
const CommentsAdminPage = lazy(() => import('./pages/Admin/CommentsAdminPage'))
const ResultsAdminPage = lazy(() => import('./pages/Admin/ResultsAdminPage'))
const UsersPage = lazy(() => import('./pages/Admin/UsersPage'))
const GroupsAdminPage = lazy(() => import('./pages/Admin/GroupsAdminPage'))
const CertificatesPage = lazy(() => import('./pages/Admin/CertificatesPage'))

const MentorDashboardPage = lazy(() => import('./pages/Mentor/MentorDashboardPage'))
const MentorGroupsPage = lazy(() => import('./pages/Mentor/GroupsPage'))
const MentorGroupDetailPage = lazy(() => import('./pages/Mentor/GroupDetailPage'))
const MentorAttendancePage = lazy(() => import('./pages/Mentor/AttendancePage'))
const MentorLessonsPage = lazy(() => import('./pages/Mentor/LessonsPage'))
const MentorLessonDetailPage = lazy(() => import('./pages/Mentor/LessonDetailPage'))
const MentorHomeworkReviewPage = lazy(() => import('./pages/Mentor/HomeworkReviewPage'))
const MentorProfilePage = lazy(() => import('./pages/Mentor/ProfilePage'))
const MentorStudentsPage = lazy(() => import('./pages/Mentor/StudentsPage'))

const StudentDashboardPage = lazy(() => import('./pages/Student/StudentDashboardPage'))
const StudentMyCoursesPage = lazy(() => import('./pages/Student/MyCoursesPage'))
const StudentCourseWatchPage = lazy(() => import('./pages/Student/CourseWatchPage'))
const StudentHomeworkPage = lazy(() => import('./pages/Student/HomeworkPage'))
const StudentHomeworkDetailPage = lazy(() => import('./pages/Student/HomeworkDetailPage'))
const StudentPaymentsPage = lazy(() => import('./pages/Student/PaymentsPage'))
const StudentCertificatesPage = lazy(() => import('./pages/Student/CertificatesPage'))
const StudentProfilePage = lazy(() => import('./pages/Student/ProfilePage'))

/** Har bir sahifa alohida chunk sifatida yuklanadi. */
const page = (Component: ComponentType) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
)

const router = createBrowserRouter([
  { path: '/', element: page(LandingPage) },
  // Landing dizaynidagi sahifalar — o‘z Navbar/Footer'i bilan keladi.
  { path: '/courses', element: page(CoursesPage) },
  { path: '/courses/:id', element: page(CourseDetailPage) },
  { path: '/contact', element: page(ContactPage) },
  {
    element: <PublicLayout />,
    children: [
      { path: '/about', element: page(AboutPage) },
      { path: '/certificate/:id', element: page(CertificatePage) },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: page(LoginPage) },
      { path: '/register', element: page(RegisterPage) },
      { path: '/forgot-password', element: page(ForgotPasswordPage) },
      { path: '/verify-code', element: page(VerifyCodePage) },
      { path: '/reset-password', element: page(ResetPasswordPage) },
      { path: '/reset-password/:token', element: page(ResetPasswordPage) },
    ],
  },
  {
    element: <AdminLayout />,
    children: [
      { path: '/admin', element: <Navigate to="/admin/dashboard" replace /> },
      { path: '/admin/dashboard', element: page(AdminDashboardPage) },
      { path: '/admin/administrators', element: page(AdministratorsAdminPage) },
      { path: '/admin/mentors', element: page(MentorsAdminPage) },
      { path: '/admin/mentors/:id/courses', element: page(MentorCoursesPage) },
      { path: '/admin/assistants', element: page(AssistantsAdminPage) },
      { path: '/admin/students', element: page(StudentsAdminPage) },
      { path: '/admin/courses', element: page(CoursesAdminPage) },
      { path: '/admin/categories', element: page(CategoriesAdminPage) },
      { path: '/admin/sections', element: page(SectionsAdminPage) },
      { path: '/admin/lessons', element: page(LessonsAdminPage) },
      { path: '/admin/comments', element: page(CommentsAdminPage) },
      { path: '/admin/payments', element: page(PaymentsAdminPage) },
      { path: '/admin/results', element: page(ResultsAdminPage) },
      { path: '/admin/profile', element: page(ProfileAdminPage) },
      { path: '/admin/users', element: page(UsersPage) },
      { path: '/admin/groups', element: page(GroupsAdminPage) },
      { path: '/admin/certificates', element: page(CertificatesPage) },
    ],
  },
  {
    element: <MentorLayout />,
    children: [
      { path: '/mentor', element: <Navigate to="/mentor/dashboard" replace /> },
      { path: '/mentor/dashboard', element: page(MentorDashboardPage) },
      { path: '/mentor/groups', element: page(MentorGroupsPage) },
      { path: '/mentor/groups/:id', element: page(MentorGroupDetailPage) },
      { path: '/mentor/groups/:id/attendance', element: page(MentorAttendancePage) },
      { path: '/mentor/lessons', element: page(MentorLessonsPage) },
      { path: '/mentor/lessons/:id', element: page(MentorLessonDetailPage) },
      { path: '/mentor/homework', element: page(MentorHomeworkReviewPage) },
      { path: '/mentor/attendance', element: page(MentorAttendancePage) },
      { path: '/mentor/students', element: page(MentorStudentsPage) },
      { path: '/mentor/profile', element: page(MentorProfilePage) },
    ],
  },
  {
    element: <StudentLayout />,
    children: [
      { path: '/student', element: <Navigate to="/student/my-courses" replace /> },
      { path: '/student/dashboard', element: page(StudentDashboardPage) },
      { path: '/student/my-courses', element: page(StudentMyCoursesPage) },
      { path: '/student/homework', element: page(StudentHomeworkPage) },
      { path: '/student/homework/:id', element: page(StudentHomeworkDetailPage) },
      { path: '/student/payments', element: page(StudentPaymentsPage) },
      { path: '/student/certificates', element: page(StudentCertificatesPage) },
      { path: '/student/profile', element: page(StudentProfilePage) },
    ],
  },
  {
    // Kursni tomosha qilish — to'liq ekranli, rail'siz layout.
    element: <CourseWatchLayout />,
    children: [
      { path: '/student/courses/:courseId/watch', element: page(StudentCourseWatchPage) },
    ],
  },
])

export default router
