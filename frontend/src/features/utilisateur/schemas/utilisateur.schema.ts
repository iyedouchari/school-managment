import { z } from 'zod'
export const utilisateurSchema = z.object({
  id: z.number(),
  email: z.string(),
  role: z.string(),
  actif: z.boolean(),
  nom: z.string().nullish(),
  prenom: z.string().nullish(),
})
