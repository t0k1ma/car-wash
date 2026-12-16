import { Navigate, Route, Routes } from 'react-router-dom'
import { CabinetLayout } from './components/layout/CabinetLayout'
import { MainLayout } from './components/layout/MainLayout'
import { ManagerLayout } from './components/layout/ManagerLayout'
import { CatalogPage } from './pages/CatalogPage'
import { ContactsPage } from './pages/ContactsPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { NewInquiryPage } from './pages/NewInquiryPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RegisterPage } from './pages/RegisterPage'
import { ServiceDetailPage } from './pages/ServiceDetailPage'
import { MyInquiriesPage } from './pages/cabinet/MyInquiriesPage'
import { MyInquiryDetailPage } from './pages/cabinet/MyInquiryDetailPage'
import { MyReviewsPage } from './pages/cabinet/MyReviewsPage'
import { ProfilePage } from './pages/cabinet/ProfilePage'
import { ManagerDashboardPage } from './pages/manager/ManagerDashboardPage'
import { ManagerInquiriesPage } from './pages/manager/ManagerInquiriesPage'
import { ManagerReviewsPage } from './pages/manager/ManagerReviewsPage'
import { ProtectedRoute } from './routes/ProtectedRoute'

export function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/services/:slug" element={<ServiceDetailPage />} />
        <Route path="/contacts" element={<ContactsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/inquiries/new" element={<NewInquiryPage />} />
          <Route path="/cabinet" element={<CabinetLayout />}>
            <Route index element={<Navigate to="/cabinet/reviews" replace />} />
            <Route path="reviews" element={<MyReviewsPage />} />
            <Route path="inquiries" element={<MyInquiriesPage />} />
            <Route path="inquiries/:id" element={<MyInquiryDetailPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['manager', 'admin']} />}>
          <Route path="/manager" element={<ManagerLayout />}>
            <Route index element={<ManagerDashboardPage />} />
            <Route path="inquiries" element={<ManagerInquiriesPage />} />
            <Route path="reviews" element={<ManagerReviewsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
