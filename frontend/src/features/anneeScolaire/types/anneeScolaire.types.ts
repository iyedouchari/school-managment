import type { z } from 'zod'
import type { anneeScolaireSchema } from '../schemas/anneeScolaire.schema'
export type AnneeScolaire = z.infer<typeof anneeScolaireSchema>
