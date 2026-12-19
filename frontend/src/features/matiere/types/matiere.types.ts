import type { z } from 'zod'
import type { matiereSchema } from '../schemas/matiere.schema'
export type Matiere = z.infer<typeof matiereSchema>
