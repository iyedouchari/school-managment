import { z } from 'zod'
export const classeSchema = z.looseObject({
  id: z.number(),
  annee: z.number(),
  niveau: z.number(),
  filiere: z.number().nullish(),
  nom: z.string(),
})
