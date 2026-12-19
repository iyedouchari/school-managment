import { collection } from '../../../api/axiosClient'
import { ressourceSchema } from '../schemas/ressource.schema'
import type { Ressource } from '../types/ressource.types'
export async function listRessource(token: string): Promise<Ressource[]> {
  return ressourceSchema.array().parse(await collection(token, 'ressources'))
}
