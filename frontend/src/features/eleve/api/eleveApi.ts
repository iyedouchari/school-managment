import { collection, api } from '../../../api/axiosClient'
import { eleveSchema } from '../schemas/eleve.schema'
import type { Eleve } from '../types/eleve.types'
export async function listEleve(token: string): Promise<Eleve[]> {
  return eleveSchema.array().parse(await collection(token, 'eleves'))
}
export function getContacts(token: string): Promise<Record<number, string>> {
  return api('me/contacts', token)
}
