import { collection } from '../../../api/axiosClient'
import { salleSchema } from '../schemas/salle.schema'
import type { Salle } from '../types/salle.types'
export async function listSalle(token: string): Promise<Salle[]> {
  return salleSchema.array().parse(await collection(token, 'salles'))
}
