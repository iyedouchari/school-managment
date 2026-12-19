import { collection } from '../../../api/axiosClient'
import { emploiDuTempsSchema } from '../schemas/emploiDuTemps.schema'
import type { EmploiDuTemps } from '../types/emploiDuTemps.types'
export async function listEmploiDuTemps(
  token: string,
): Promise<EmploiDuTemps[]> {
  return emploiDuTempsSchema.array().parse(await collection(token, 'seances'))
}
