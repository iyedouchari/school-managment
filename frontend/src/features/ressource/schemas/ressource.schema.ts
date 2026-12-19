import { z } from 'zod'
export const ressourceSchema = z.looseObject({
  id: z.number(),
  affectation: z.number(),
  titre: z.string(),
  type: z.string(),
  consignes: z.string().nullish(),
  echeance: z.string().nullish(),
})
