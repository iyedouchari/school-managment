import { z } from 'zod'
export const bulletinSchema = z.looseObject({
  id: z.number(),
  inscription: z.number(),
  periode: z.number(),
  statut: z.enum(['BROUILLON', 'VALIDE', 'PUBLIE']),
  dateGeneration: z.string().nullish(),
  moyenne: z.number().nullable(),
  snapshot: z.string().nullish(),
  appreciation: z.string().nullish(),
  publication: z.string().nullish(),
  details: z.string(),
})
