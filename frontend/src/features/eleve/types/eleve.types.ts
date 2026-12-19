import type { z } from 'zod'
import type { eleveSchema } from '../schemas/eleve.schema'
export type Eleve = z.infer<typeof eleveSchema>
