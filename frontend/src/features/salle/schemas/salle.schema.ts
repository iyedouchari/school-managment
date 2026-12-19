import { z } from 'zod'
export const salleSchema = z.looseObject({
  id: z.number(),
  numero: z.string(),
  capacite: z.number(),
})
