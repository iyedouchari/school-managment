import { collection } from '../../../api/axiosClient'
import { utilisateurSchema } from '../schemas/utilisateur.schema'
import type { Utilisateur } from '../types/utilisateur.types'
export async function listUtilisateur(token: string): Promise<Utilisateur[]> {
  return utilisateurSchema
    .array()
    .parse(await collection(token, 'utilisateurs'))
}
