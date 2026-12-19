import type { z } from 'zod'
import type { inscriptionSchema } from '../schemas/inscription.schema'
export type Inscription = z.infer<typeof inscriptionSchema>
