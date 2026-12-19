import { collection } from '../../../api/axiosClient'
import { filiereSchema } from '../schemas/filiere.schema'
import type { Filiere } from '../types/filiere.types'
export async function listFiliere(token: string): Promise<Filiere[]> {
  return filiereSchema.array().parse(await collection(token, 'filieres'))
}
