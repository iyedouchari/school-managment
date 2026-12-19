import type { z } from 'zod'
import type { niveauSchema } from '../schemas/niveau.schema'
export type Niveau = z.infer<typeof niveauSchema>
