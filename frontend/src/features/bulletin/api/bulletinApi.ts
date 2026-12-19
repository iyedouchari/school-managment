import { collection } from '../../../api/axiosClient'
import { bulletinSchema } from '../schemas/bulletin.schema'
import type { Bulletin } from '../types/bulletin.types'
export async function listBulletin(token: string): Promise<Bulletin[]> {
  return bulletinSchema.array().parse(await collection(token, 'bulletins'))
}
