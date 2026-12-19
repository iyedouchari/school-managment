import { collection } from '../../../api/axiosClient'
import { inscriptionSchema } from '../schemas/inscription.schema'
import type { Inscription } from '../types/inscription.types'
export async function listInscription(token: string): Promise<Inscription[]> {
  return inscriptionSchema
    .array()
    .parse(await collection(token, 'inscriptions'))
}
