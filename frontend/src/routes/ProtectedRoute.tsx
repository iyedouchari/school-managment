import { Navigate, useLocation, matchPath } from 'react-router-dom'
import { routes } from './AppRoutes'
import { DashboardLayout } from '../layouts/DashboardLayout'
import { useAuth } from '../context/AuthContext'
import { LoginPage } from '../features/auth/pages/LoginPage'
export function ProtectedRoute() {
  const { session, exit, enter } = useAuth()
  const loc = useLocation()
  if (!session) return <LoginPage enter={enter} />
  const base = '/' + session.user.role.toLowerCase() + '/'
  const screen = routes.find(([path]) => matchPath('/' + path, loc.pathname))
  if (!screen || !loc.pathname.startsWith(base))
    return <Navigate to={base + 'dashboard'} replace />
  return <DashboardLayout session={session} exit={exit} screenId={screen[1]} />
}
