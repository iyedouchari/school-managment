import type { z } from 'zod'
import type { emploiDuTempsSchema } from '../schemas/emploiDuTemps.schema'
export type EmploiDuTemps = z.infer<typeof emploiDuTempsSchema>
