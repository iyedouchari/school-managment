import type { z } from 'zod'
import type { classeSchema } from '../schemas/classe.schema'
export type Classe = z.infer<typeof classeSchema>
