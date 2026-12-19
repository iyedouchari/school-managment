import type { z } from 'zod'
import type { ressourceSchema } from '../schemas/ressource.schema'
export type Ressource = z.infer<typeof ressourceSchema>
