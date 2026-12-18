import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminRoute } from './components/AdminRoute'
import { AppLayout } from './components/AppLayout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AdminChaptersPage } from './pages/AdminChaptersPage'
import { AdminCourseCreatePage } from './pages/AdminCourseCreatePage'
import { AdminCourseEditPage } from './pages/AdminCourseEditPage'
import { AdminCoursesPage } from './pages/AdminCoursesPage'
import { AdminLessonMaterialsPage } from './pages/AdminLessonMaterialsPage'
import { AdminLessonQuizPage } from './pages/AdminLessonQuizPage'
import { AdminLessonsPage } from './pages/AdminLessonsPage'
import { AdminOrdersPage } from './pages/AdminOrdersPage'
import { AdminUserDetailsPage } from './pages/AdminUserDetailsPage'
import { AdminUsersPage } from './pages/AdminUsersPage'
import { CourseDetailPage } from './pages/CourseDetailPage'
import { CoursesPage } from './pages/CoursesPage'
import { DashboardPage } from './pages/DashboardPage'
import { HomePage } from './pages/HomePage'
import { InfoPage } from './pages/InfoPage'
import { LessonPage } from './pages/LessonPage'
import { LoginPage } from './pages/LoginPage'
import { MockPaymentPage } from './pages/MockPaymentPage'
import { OrdersPage } from './pages/OrdersPage'
import { PaymentReturnPage } from './pages/PaymentReturnPage'
import { RegisterPage } from './pages/RegisterPage'
import './App.css'

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:courseId" element={<CourseDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/regulamin"
          element={<InfoPage title="Regulamin" description="Regulamin serwisu jest w przygotowaniu." />}
        />
        <Route
          path="/polityka-prywatnosci"
          element={<InfoPage title="Polityka prywatności" description="Polityka prywatności jest w przygotowaniu." />}
        />
        <Route
          path="/kontakt"
          element={<InfoPage title="Kontakt" description="Dane kontaktowe pojawią się wkrótce." />}
        />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/lessons/:lessonId" element={<LessonPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/payment/mock" element={<MockPaymentPage />} />
          <Route path="/payment/return" element={<PaymentReturnPage />} />

          <Route element={<AdminRoute />}>
            <Route path="/admin/courses" element={<AdminCoursesPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/users/:userId" element={<AdminUserDetailsPage />} />
            <Route path="/admin/courses/new" element={<AdminCourseCreatePage />} />
            <Route path="/admin/courses/:courseId/edit" element={<AdminCourseEditPage />} />
            <Route path="/admin/courses/:courseId/chapters" element={<AdminChaptersPage />} />
            <Route path="/admin/courses/:courseId/chapters/:chapterId/lessons" element={<AdminLessonsPage />} />
            <Route
              path="/admin/courses/:courseId/chapters/:chapterId/lessons/:lessonId/materials"
              element={<AdminLessonMaterialsPage />}
            />
            <Route
              path="/admin/courses/:courseId/chapters/:chapterId/lessons/:lessonId/quiz"
              element={<AdminLessonQuizPage />}
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
