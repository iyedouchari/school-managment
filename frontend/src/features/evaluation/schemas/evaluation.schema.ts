import { z } from 'zod'
export const evaluationSchema = z.looseObject({
  id: z.number(),
  affectation: z.number(),
  periode: z.number(),
  titre: z.string(),
  type: z.string(),
  jour: z.string().nullable(),
  coefficient: z.number(),
  bareme: z.number(),
})
