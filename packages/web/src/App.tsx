import { createBrowserRouter, Outlet, RouterProvider, ScrollRestoration } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { Toaster } from 'react-hot-toast'
import WebKitBlurCanceller from './components/parts/WebKitBlurCanceller'
import AdminEventListPage from './pages/AdminEventListPage/AdminEventListPage'
import AdminOrganizationListPage from './pages/AdminOrganizationListPage/AdminOrganizationListPage'
import AdminUserListPage from './pages/AdminUserListPage/AdminUserListPage'
import CircleAttendanceExportPage from './pages/CircleAttendanceExportPage/CircleAttendanceExportPage'
import EventAdmissionLinkPage from './pages/EventAdmissionLinkPage/EventAdmissionLinkPage'
import EventCircleAttendanceRecordPage from './pages/EventCircleAttendanceRecordPage/EventCircleAttendanceRecordPage'
import EventCircleManagePage from './pages/EventCircleManagePage/EventCircleManagePage'
import EventCircleRollCallPage from './pages/EventCircleRollCallPage/EventCircleRollCallPage'
import EventViewPage from './pages/EventViewPage/EventViewPage'
import GuidePage from './pages/GuidePage/GuidePage'
import IndexPage from './pages/IndexPage/IndexPage'
import LoginPage from './pages/LoginPage/LoginPage'
import OIDCCallbackPage from './pages/OIDCCallbackPage/OIDCCallbackPage'
import AuthenticationProvider from './providers/AuthenticationProvider'

const Root: React.FC = () => (
  <>
    <AuthenticationProvider>
      <Outlet />
    </AuthenticationProvider>
    <ScrollRestoration />
  </>
)

const router = createBrowserRouter([
  {
    path: '/',
    element: <Root />,
    children: [
      {
        index: true,
        element: <IndexPage />
      },
      {
        path: 'login',
        element: <LoginPage />
      },
      {
        path: 'events',
        children: [
          {
            path: ':code',
            children: [
              {
                index: true,
                element: <EventViewPage />
              },
              {
                path: 'roll-call',
                element: <EventCircleRollCallPage />
              },
              {
                path: 'records',
                element: <EventCircleAttendanceRecordPage />
              },
              {
                path: 'manage',
                element: <EventCircleManagePage />
              },
              {
                path: 'admissions',
                element: <EventAdmissionLinkPage />
              },
              {
                path: 'export',
                element: <CircleAttendanceExportPage />
              }
            ]
          }
        ]
      },
      {
        path: 'admin',
        children: [
          {
            path: 'organizations',
            children: [
              {
                index: true,
                element: <AdminOrganizationListPage />
              }
            ]
          },
          {
            path: 'users',
            children: [
              {
                index: true,
                element: <AdminUserListPage />
              }
            ]
          },
          {
            path: 'events',
            children: [
              {
                index: true,
                element: <AdminEventListPage />
              }
            ]
          }
        ]
      },
      {
        path: 'guide',
        element: <GuidePage />
      },
      {
        path: 'oidc/callback',
        element: <OIDCCallbackPage />
      }
    ]
  }
])

const App: React.FC = () => {
  return (
    <>
      <WebKitBlurCanceller />
      <Toaster />
      <HelmetProvider>
        <RouterProvider router={router} />
      </HelmetProvider>
    </>
  )
}

export default App
