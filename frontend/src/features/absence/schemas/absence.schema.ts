import { z } from 'zod'
export const absenceSchema = z.looseObject({
  id: z.number(),
  seance: z.number(),
  inscription: z.number(),
  statut: z.string(),
  justification: z.string().nullish(),
})
