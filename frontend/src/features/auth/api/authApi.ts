import axios from 'axios'
import { api, type Session } from '../../../api/axiosClient'
export class TemporaryPassword extends Error {}

export async function login(email: string, password: string, newPassword?: string): Promise<Session> {
  const res = await axios.post(
    '/api/auth/login',
    { email, password, newPassword },
    { validateStatus: () => true },
  )
  if (res.status === 403 && res.data?.message) throw Error(res.data.message)
  if (newPassword && res.status === 400) throw Error('Utilisez un mot de passe différent de 10 caractères minimum et 72 octets maximum.')
  if (res.status >= 400) throw Error("Adresse e-mail ou mot de passe incorrect.")
  if (res.data?.changeRequired) throw new TemporaryPassword('Choisissez un mot de passe personnel pour continuer.')
  return res.data
}
export function logout(token: string) {
  return api('auth/logout', token, 'POST')
}
