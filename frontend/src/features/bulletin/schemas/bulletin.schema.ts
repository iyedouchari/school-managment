import { z } from 'zod'
export const bulletinSchema = z.looseObject({
  id: z.number(),
  inscription: z.number(),
  periode: z.number(),
  statut: z.string(),
  moyenne: z.number(),
  details: z.string(),
})
