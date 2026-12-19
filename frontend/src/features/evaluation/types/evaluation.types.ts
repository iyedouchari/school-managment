import type { z } from 'zod'
import type { evaluationSchema } from '../schemas/evaluation.schema'
export type Evaluation = z.infer<typeof evaluationSchema>
