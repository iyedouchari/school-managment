import { z } from 'zod'
export const eleveSchema = z.looseObject({
  id: z.number(),
  utilisateur: z.number().nullish(),
  matricule: z.string(),
  nom: z.string(),
  prenom: z.string(),
})
