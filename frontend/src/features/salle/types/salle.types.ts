import type { z } from 'zod'
import type { salleSchema } from '../schemas/salle.schema'
export type Salle = z.infer<typeof salleSchema>
