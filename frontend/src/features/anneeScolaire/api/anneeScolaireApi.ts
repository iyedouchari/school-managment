import { collection } from '../../../api/axiosClient'
import { anneeScolaireSchema } from '../schemas/anneeScolaire.schema'
import type { AnneeScolaire } from '../types/anneeScolaire.types'
export async function listAnneeScolaire(
  token: string,
): Promise<AnneeScolaire[]> {
  return anneeScolaireSchema
    .array()
    .parse(await collection(token, 'annees-scolaires'))
}
