import axios from 'axios'
import { api, type Session } from '../../../api/axiosClient'
export async function login(email: string, password: string): Promise<Session> {
  const res = await axios.post(
    '/api/auth/login',
    { email, password },
    { validateStatus: () => true },
  )
  if (res.status === 403 && res.data?.message) throw Error(res.data.message)
  if (res.status >= 400) throw Error("Adresse e-mail ou mot de passe incorrect.")
  return res.data
}
export function logout(token: string) {
  return api('auth/logout', token, 'POST')
}
