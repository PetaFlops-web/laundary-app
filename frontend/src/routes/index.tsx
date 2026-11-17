import { Navigate, createBrowserRouter } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout'
import { CustomerLayout } from '../layouts/CustomerLayout'
import { PublicLayout } from '../layouts/PublicLayout'
import { AdminBookingDetailPage } from './admin/AdminBookingDetailPage'
import { AdminBookingsPage } from './admin/AdminBookingsPage'
import { AdminChatPage } from './admin/AdminChatPage'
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
import { BookingListPage } from './BookingListPage'
import { HomePage } from './HomePage'
import { KontakPage } from './KontakPage'
import { LayananPage } from './LayananPage'
import { LoginPage } from './LoginPage'
import { OrderDetailPage } from './OrderDetailPage'
import { OrderListPage } from './OrderListPage'
import { ProfilPage } from './ProfilPage'
import { RegisterPage } from './RegisterPage'
import { RequireAuth, RequireRole } from './guards'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'layanan', element: <LayananPage /> },
      { path: 'kontak', element: <KontakPage /> },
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
    element: <RequireAuth />,
    children: [
      {
        element: <CustomerLayout />,
        children: [
          { path: 'profil', element: <ProfilPage /> },
          { path: 'booking', element: <BookingListPage /> },
          { path: 'booking/baru', element: <BookingFormPage /> },
          { path: 'booking/:id', element: <BookingDetailPage /> },
          { path: 'orders', element: <OrderListPage /> },
          { path: 'orders/:id', element: <OrderDetailPage /> },
        ],
      },
    ],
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
