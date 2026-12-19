import { collection } from '../../../api/axiosClient'
import { absenceSchema } from '../schemas/absence.schema'
import type { Absence } from '../types/absence.types'
export async function listAbsence(token: string): Promise<Absence[]> {
  return absenceSchema.array().parse(await collection(token, 'absences'))
}
