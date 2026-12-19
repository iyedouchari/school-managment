import { z } from 'zod'
export const filiereSchema = z.looseObject({ id: z.number(), nom: z.string() })
