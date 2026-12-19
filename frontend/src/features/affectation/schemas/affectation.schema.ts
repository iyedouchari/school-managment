import { z } from 'zod'
export const affectationSchema = z.looseObject({
  id: z.number(),
  enseignant: z.number(),
  classe: z.number(),
  matiere: z.number(),
  coefficient: z.number(),
})
