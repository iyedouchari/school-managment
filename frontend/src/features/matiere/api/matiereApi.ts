import { collection } from '../../../api/axiosClient'
import { matiereSchema } from '../schemas/matiere.schema'
import type { Matiere } from '../types/matiere.types'
export async function listMatiere(token: string): Promise<Matiere[]> {
  return matiereSchema.array().parse(await collection(token, 'matieres'))
}
