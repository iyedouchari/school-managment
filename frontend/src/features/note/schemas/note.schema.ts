import { z } from 'zod'
import { evaluationSchema } from '../../evaluation/schemas/evaluation.schema'
import { affectationSchema } from '../../affectation/schemas/affectation.schema'
export const noteSchema = z.looseObject({
  id: z.number(),
  evaluation: z.number(),
  inscription: z.number(),
  dateSaisie: z.string(),
  valeur: z.number(),
  archive: z.object({
    evaluation: evaluationSchema,
    cours: affectationSchema,
    enseignant: z.string(),
  }).nullish(),
  commentaire: z.string().nullish(),
})
