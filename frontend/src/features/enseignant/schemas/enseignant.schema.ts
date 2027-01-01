import { z } from 'zod'
export const enseignantSchema = z.looseObject({
  id: z.number(),
  utilisateur: z.number().nullish(),
  matricule: z.string(),
  nom: z.string(),
  prenom: z.string(),
  specialite: z.string().nullish(),
})
