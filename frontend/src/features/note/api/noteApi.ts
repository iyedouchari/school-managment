import { collection } from '../../../api/axiosClient'
import { noteSchema } from '../schemas/note.schema'
import type { Note } from '../types/note.types'
export async function listNote(token: string): Promise<Note[]> {
  return noteSchema.array().parse(await collection(token, 'notes'))
}
