import { api, axiosClient, type Session } from '../../../api/axiosClient'
export async function login(email: string, password: string): Promise<Session> {
  const res = await axiosClient.request({
    baseURL: '',
    url: '/api/auth/login',
    method: 'POST',
    data: { email, password },
  })
  if (res.status === 403) throw Error('Accès refusé.')
  if (res.status >= 400) throw Error('Identifiants incorrects ou compte inactif.')
  return res.data
}
export function logout(token: string) {
  return api('auth/logout', token, 'POST')
}
