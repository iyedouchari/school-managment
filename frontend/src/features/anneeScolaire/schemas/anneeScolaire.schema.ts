import { z } from 'zod'
export const anneeScolaireSchema = z.looseObject({
  id: z.number(),
  libelle: z.string(),
  debut: z.string(),
  fin: z.string(),
  cloture: z.boolean(),
})
