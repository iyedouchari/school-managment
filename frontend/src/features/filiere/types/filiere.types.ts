import type { z } from 'zod'
import type { filiereSchema } from '../schemas/filiere.schema'
export type Filiere = z.infer<typeof filiereSchema>
