import { z } from 'zod'
export const inscriptionSchema = z.looseObject({
  id: z.number(),
  eleve: z.number(),
  classe: z.number(),
  entree: z.string(),
  statut: z.string(),
})
