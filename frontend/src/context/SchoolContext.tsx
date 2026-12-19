import { createContext, useContext } from 'react'
import { school } from '../utils/school'
import type { Session } from '../api/axiosClient'
type Portal = ReturnType<typeof school> & {
  session: Session
  refresh: () => Promise<void>
  run: (job: () => Promise<unknown>, done?: string) => Promise<void>
  busy: boolean
}
export const Context = createContext<Portal>(null!)
export const useSchool = () => useContext(Context)
