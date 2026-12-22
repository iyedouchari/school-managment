import { z } from 'zod'

const count = z.number().int().nonnegative()
export const dashboardSchema = z.object({
  moyenne: z.number().min(0).max(20).nullable(),
  notes: count,
  aSaisir: count,
  presents: count,
  absences: count,
  retards: count,
  justifiees: count,
  valides: count,
  brouillons: count,
  publies: count,
})

export const subjectSchema = z.object({
  nom: z.string(),
  enseignant: z.string(),
  coefficient: z.number().positive(),
  moyenne: z.number(),
  classe: z.number(),
  minimum: z.number(),
  maximum: z.number(),
  commentaire: z.string(),
})

export const summarySchema = z.object({
  inscription: z.number(),
  periode: z.number(),
  classe: z.number().nullable(),
  rang: count,
  effectif: count,
  subjects: z.record(z.string(), subjectSchema),
})
