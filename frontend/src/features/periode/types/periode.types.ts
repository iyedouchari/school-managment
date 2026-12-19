import type { z } from 'zod'
import type { periodeSchema } from '../schemas/periode.schema'
export type Periode = z.infer<typeof periodeSchema>
