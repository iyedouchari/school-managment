import type { z } from 'zod'
import type { noteSchema } from '../schemas/note.schema'
export type Note = z.infer<typeof noteSchema>
