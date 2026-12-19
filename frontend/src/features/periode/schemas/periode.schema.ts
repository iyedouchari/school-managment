import { z } from 'zod'
export const periodeSchema = z.looseObject({
  id: z.number(),
  annee: z.number(),
  nom: z.string(),
  debut: z.string(),
  fin: z.string(),
  cloture: z.boolean(),
})
