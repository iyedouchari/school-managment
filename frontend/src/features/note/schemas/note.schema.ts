import { z } from 'zod'
export const noteSchema = z.looseObject({
  id: z.number(),
  evaluation: z.number(),
  inscription: z.number(),
  valeur: z.number(),
})
