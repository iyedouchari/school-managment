import { collection } from '../../../api/axiosClient'
import { periodeSchema } from '../schemas/periode.schema'
import type { Periode } from '../types/periode.types'
export async function listPeriode(token: string): Promise<Periode[]> {
  return periodeSchema.array().parse(await collection(token, 'periodes'))
}
