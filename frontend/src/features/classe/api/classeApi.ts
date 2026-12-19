import { collection } from '../../../api/axiosClient'
import { classeSchema } from '../schemas/classe.schema'
import type { Classe } from '../types/classe.types'
export async function listClasse(token: string): Promise<Classe[]> {
  return classeSchema.array().parse(await collection(token, 'classes'))
}
