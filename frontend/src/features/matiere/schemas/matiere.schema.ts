import { z } from 'zod'
export const matiereSchema = z.looseObject({
  id: z.number(),
  code: z.string(),
  nom: z.string(),
})
