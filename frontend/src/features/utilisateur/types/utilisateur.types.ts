import type { z } from 'zod'
import type { utilisateurSchema } from '../schemas/utilisateur.schema'
export type Utilisateur = z.infer<typeof utilisateurSchema>
