import { z } from 'zod'
export const niveauSchema = z.looseObject({ id: z.number(), nom: z.string() })
