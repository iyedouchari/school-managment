import { z } from 'zod'
export const utilisateurSchema = z.object({
  id: z.number(),
  email: z.string(),
  role: z.string(),
  etat: z.string().optional(),
  motifRefus: z.string().nullish(),
  actif: z.boolean(),
  nom: z.string().nullish(),
  prenom: z.string().nullish(),
})
