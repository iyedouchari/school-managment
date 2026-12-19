import { collection } from '../../../api/axiosClient'
import { niveauSchema } from '../schemas/niveau.schema'
import type { Niveau } from '../types/niveau.types'
export async function listNiveau(token: string): Promise<Niveau[]> {
  return niveauSchema.array().parse(await collection(token, 'niveaux'))
}
