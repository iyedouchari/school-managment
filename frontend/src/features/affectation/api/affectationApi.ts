import { collection } from '../../../api/axiosClient'
import { affectationSchema } from '../schemas/affectation.schema'
import type { Affectation } from '../types/affectation.types'
export async function listAffectation(token: string): Promise<Affectation[]> {
  return affectationSchema
    .array()
    .parse(await collection(token, 'affectations'))
}
