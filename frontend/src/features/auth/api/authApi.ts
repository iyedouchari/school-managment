import { api, type Session } from '../../../api/axiosClient'
export function login(email: string, password: string): Promise<Session> {
  return api('auth/login', '', 'POST', { email, password })
}
export function logout(token: string) {
  return api('auth/logout', token, 'POST')
}
