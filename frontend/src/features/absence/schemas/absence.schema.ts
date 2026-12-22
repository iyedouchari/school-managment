import { z } from 'zod'
export const absenceSchema = z.looseObject({
  id: z.number(),
  seance: z.number(),
  inscription: z.number(),
  statut: z.enum(['PRESENT', 'ABSENT', 'RETARD', 'JUSTIFIE']),
  dateSaisie: z.string(),
  debut: z.string(),
  fin: z.string(),
  annulee: z.boolean(),
  matiere: z.string(),
  justification: z.string().nullish(),
})
