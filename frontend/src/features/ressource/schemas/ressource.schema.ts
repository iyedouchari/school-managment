import { z } from 'zod'
export const ressourceSchema = z.looseObject({
  id: z.number(),
  affectation: z.number(),
  titre: z.string(),
  document: z.boolean(),
  type: z.enum(['SUPPORT', 'DEVOIR', 'COURS', 'EXERCICE', 'CORRECTION', 'DOCUMENT', 'AUTRE']),
  fichierUrl: z.url({ protocol: /^https$/ }).nullish(),
  dateAjout: z.string(),
  consignes: z.string().nullish(),
  echeance: z.string().nullish(),
})
