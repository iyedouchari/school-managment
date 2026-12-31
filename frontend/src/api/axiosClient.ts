import axios from 'axios'
import type { Session, Data, RecordData } from '../types/api'
export type { Session, Data, RecordData } from '../types/api'
export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1/',
  validateStatus: () => true,
})
export async function api(
  path: string,
  token = '',
  method = 'GET',
  body?: unknown,
) {
  const download =
    method === 'GET' && (path.endsWith('/fichier') || path.endsWith('/pdf'))
  const response = await axiosClient.request({
    url: path,
    method,
    data: body,
    responseType: download ? 'blob' : 'json',
    headers: token ? { Authorization: 'Bearer ' + token } : {},
  })
  if (response.status >= 400) {
    if (response.status === 401 && token)
      window.dispatchEvent(new Event('expired'))
    throw Error(
      (
        {
          401: 'Identifiants incorrects ou compte inactif.',
          403: 'Accès refusé.',
          409: 'Doublon, contrainte de données ou conflit de planning.',
          400: 'Vérifiez les valeurs, les dates et les affectations.',
          404: 'Élément introuvable.',
        } as Record<number, string>
      )[response.status] || 'Service indisponible.',
    )
  }
  if (download) {
    const disp = String(response.headers?.['content-disposition'] || '')
    const match = disp.match(/filename="?([^";]+)"?/i)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(response.data)
    link.download =
      match?.[1] ||
      (path.endsWith('/pdf')
        ? 'bulletin-' + path.split('/')[1] + '.pdf'
        : 'document.pdf')
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10000)
    return
  }
  return response.data || null
}
export async function collection(token: string, path: string) {
  const rows: RecordData[] = []
  for (let page = 0; ; page++) {
    const batch = await api(path + '?page=' + page, token)
    rows.push(...batch)
    if (batch.length < 500) return rows
  }
}
