import { QueryProvider } from './providers/QueryProvider'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './routes/ProtectedRoute'
export default function App() {
  return (
    <QueryProvider>
      <AuthProvider>
        <ProtectedRoute />
      </AuthProvider>
    </QueryProvider>
  )
}
