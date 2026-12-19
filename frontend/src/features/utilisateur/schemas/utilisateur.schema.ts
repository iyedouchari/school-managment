import { z } from 'zod'
export const utilisateurSchema = z.looseObject({
  id: z.number(),
  email: z.string(),
  role: z.string(),
  actif: z.boolean(),
})
