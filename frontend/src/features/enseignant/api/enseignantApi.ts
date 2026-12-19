import { collection } from '../../../api/axiosClient'
import { enseignantSchema } from '../schemas/enseignant.schema'
import type { Enseignant } from '../types/enseignant.types'
export async function listEnseignant(token: string): Promise<Enseignant[]> {
  return enseignantSchema.array().parse(await collection(token, 'enseignants'))
}
