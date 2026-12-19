import type { z } from 'zod'
import type { affectationSchema } from '../schemas/affectation.schema'
export type Affectation = z.infer<typeof affectationSchema>
