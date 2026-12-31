import { z } from 'zod'
export const ressourceSchema = z.looseObject({
  id: z.number(),
  affectation: z.number(),
  titre: z.string(),
  document: z.boolean(),
  type: z.enum(['SUPPORT', 'DEVOIR', 'COURS', 'EXERCICE', 'CORRECTION', 'DOCUMENT', 'AUTRE']),
  modeDevoir: z.enum(['EXERCICE', 'RENDRE']).nullish(),
  fichierUrl: z.url({ protocol: /^https$/ }).nullish(),
  dateAjout: z.string(),
  consignes: z.string().nullish(),
  echeance: z.string().nullish(),
})

export const renduSchema = z.looseObject({
  id: z.number(),
  ressource: z.number(),
  inscription: z.number(),
  statut: z.enum(['TERMINE', 'RENDU', 'RENDU_EN_RETARD', 'CORRIGE']),
  fichierNom: z.string().nullish(),
  fichierType: z.string().nullish(),
  document: z.boolean(),
  dateRemise: z.string(),
  commentaire: z.string().nullish(),
  dateCorrection: z.string().nullish(),
})
