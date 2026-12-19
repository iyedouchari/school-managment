import type { z } from 'zod'
import type { bulletinSchema } from '../schemas/bulletin.schema'
export type Bulletin = z.infer<typeof bulletinSchema>
