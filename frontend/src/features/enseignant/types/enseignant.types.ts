import type { z } from 'zod'
import type { enseignantSchema } from '../schemas/enseignant.schema'
export type Enseignant = z.infer<typeof enseignantSchema>
