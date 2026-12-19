import {
  createContext,
  useState,
  useEffect,
  useContext,
  type ReactNode,
} from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { Session } from '../types/api'
const AuthContext = createContext<{
  session: Session | null
  exit: () => void
  enter: (s: Session) => void
}>(null!)
export const useAuth = () => useContext(AuthContext)
export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient()
  const [session, set] = useState<Session | null>(() =>
    JSON.parse(sessionStorage.getItem('session') || 'null'),
  )
  function exit() {
    sessionStorage.removeItem('session')
    client.clear()
    set(null)
  }
  useEffect(() => {
    window.addEventListener('expired', exit)
    return () => window.removeEventListener('expired', exit)
  }, [])

  function enter(s: Session) {
    sessionStorage.setItem('session', JSON.stringify(s))
    set(s)
  }
  return (
    <AuthContext.Provider value={{ session, enter, exit }}>
      {children}
    </AuthContext.Provider>
  )
}
