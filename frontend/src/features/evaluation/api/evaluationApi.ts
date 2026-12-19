import { collection } from '../../../api/axiosClient'
import { evaluationSchema } from '../schemas/evaluation.schema'
import type { Evaluation } from '../types/evaluation.types'
export async function listEvaluation(token: string): Promise<Evaluation[]> {
  return evaluationSchema.array().parse(await collection(token, 'evaluations'))
}
