import { Navigate, createBrowserRouter } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout'
import { PublicLayout } from '../layouts/PublicLayout'
import { AdminBookingDetailPage } from './admin/AdminBookingDetailPage'
import { AdminBookingsPage } from './admin/AdminBookingsPage'
import { AdminChatPage } from './admin/AdminChatPage'
import { AdminCouriersPage } from './admin/AdminCouriersPage'
import { AdminOrderDetailPage } from './admin/AdminOrderDetailPage'
import { AdminOrdersPage } from './admin/AdminOrdersPage'
import { AdminPaymentsPage } from './admin/AdminPaymentsPage'
import { AdminRemindersPage } from './admin/AdminRemindersPage'
import { AdminServicesPage } from './admin/AdminServicesPage'
import { AdminSettingsPage } from './admin/AdminSettingsPage'
import { AdminUsersPage } from './admin/AdminUsersPage'
import { AdminDashboardPage } from './AdminDashboardPage'
import { BookingDetailPage } from './BookingDetailPage'
import { BookingFormPage } from './BookingFormPage'
import { CaraKerjaPage } from './CaraKerjaPage'
import { ChatPage } from './ChatPage'
import { ForgotPasswordPage } from './ForgotPasswordPage'
import { HomePage } from './HomePage'
import { KontakPage } from './KontakPage'
import { LayananPage } from './LayananPage'
import { LoginPage } from './LoginPage'
import { OrderDetailPage } from './OrderDetailPage'
import { PaymentSuccessPage } from './PaymentSuccessPage'
import { ProfilPage } from './ProfilPage'
import { RegisterPage } from './RegisterPage'
import { ResetPasswordPage } from './ResetPasswordPage'
import { RequireAuth, RequireRole } from './guards'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'cara-kerja', element: <CaraKerjaPage /> },
      { path: 'layanan', element: <LayananPage /> },
      { path: 'kontak', element: <KontakPage /> },
      {
        element: <RequireAuth />,
        children: [
          // Navigasi Booking langsung ke formulir pemesanan laundry
          { path: 'booking', element: <BookingFormPage /> },
          { path: 'booking/baru', element: <Navigate to="/booking" replace /> },
          { path: 'booking/:id', element: <BookingDetailPage /> },
          // Riwayat pesanan, riwayat booking, dan transaksi dipusatkan di profil
          { path: 'profil', element: <ProfilPage /> },
          { path: 'chat', element: <ChatPage /> },
          { path: 'orders', element: <Navigate to="/profil?tab=orders" replace /> },
          { path: 'orders/:id', element: <OrderDetailPage /> },
          { path: 'orders/:id/payment/success', element: <PaymentSuccessPage /> },
          { path: 'payment/success', element: <PaymentSuccessPage /> },
        ],
      },
    ],
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
  },
  {
    path: '/reset-password',
    element: <ResetPasswordPage />,
  },
  {
    path: '/admin',
    element: <RequireRole role="ADMIN" />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: 'dashboard', element: <AdminDashboardPage /> },
          { path: 'bookings', element: <AdminBookingsPage /> },
          { path: 'bookings/:id', element: <AdminBookingDetailPage /> },
          { path: 'orders', element: <AdminOrdersPage /> },
          { path: 'orders/:id', element: <AdminOrderDetailPage /> },
          { path: 'couriers', element: <AdminCouriersPage /> },
          { path: 'payments', element: <AdminPaymentsPage /> },
          { path: 'chat', element: <AdminChatPage /> },
          { path: 'reminders', element: <AdminRemindersPage /> },
          { path: 'users', element: <AdminUsersPage /> },
          { path: 'services', element: <AdminServicesPage /> },
          { path: 'settings', element: <AdminSettingsPage /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])
