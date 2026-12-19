import { z } from 'zod'
export const emploiDuTempsSchema = z.looseObject({
  id: z.number(),
  affectation: z.number(),
  salle: z.number(),
  debut: z.string(),
  fin: z.string(),
  annulee: z.boolean(),
})
