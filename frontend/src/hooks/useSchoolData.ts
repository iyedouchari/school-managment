import { dashboardSchema, summarySchema } from '../features/dashboard/schemas/dashboard.schema'
import { useQueryClient } from '@tanstack/react-query'
import { listUtilisateur } from '../features/utilisateur/api/utilisateurApi'
import { api, collection, type Session, type Data } from '../api/axiosClient'
import { listEleve } from '../features/eleve/api/eleveApi'
import { listEnseignant } from '../features/enseignant/api/enseignantApi'
import { listAnneeScolaire } from '../features/anneeScolaire/api/anneeScolaireApi'
import { listPeriode } from '../features/periode/api/periodeApi'
import { listNiveau } from '../features/niveau/api/niveauApi'
import { listFiliere } from '../features/filiere/api/filiereApi'
import { listClasse } from '../features/classe/api/classeApi'
import { listMatiere } from '../features/matiere/api/matiereApi'
import { listInscription } from '../features/inscription/api/inscriptionApi'
import { listAffectation } from '../features/affectation/api/affectationApi'
import { listSalle } from '../features/salle/api/salleApi'
import { listEmploiDuTemps } from '../features/emploiDuTemps/api/emploiDuTempsApi'
import { listEvaluation } from '../features/evaluation/api/evaluationApi'
import { listNote } from '../features/note/api/noteApi'
import { listAbsence } from '../features/absence/api/absenceApi'
import { listBulletin } from '../features/bulletin/api/bulletinApi'
import { listRessource } from '../features/ressource/api/ressourceApi'
import { renduSchema } from '../features/ressource/schemas/ressource.schema'
const loaders = {
  eleves: listEleve,
  enseignants: listEnseignant,
  'annees-scolaires': listAnneeScolaire,
  periodes: listPeriode,
  niveaux: listNiveau,
  filieres: listFiliere,
  classes: listClasse,
  matieres: listMatiere,
  inscriptions: listInscription,
  affectations: listAffectation,
  salles: listSalle,
  seances: listEmploiDuTemps,
  evaluations: listEvaluation,
  notes: listNote,
  absences: listAbsence,
  bulletins: listBulletin,
  ressources: listRessource,
}
export function useSchoolData(session: Session) {
  const client = useQueryClient()
  return async () => {
    const result: Data = {}
    await client.invalidateQueries({ queryKey: ['school', session.user.id], refetchType: 'none' })
    await Promise.all(
      Object.entries(loaders).map(async ([path, load]) => {
        result[path] = await client.fetchQuery({
          queryKey: ['school', session.user.id, path],
          queryFn: async () => (await load(session.token)) as Data[string],
        })
      }),
    )
    if (session.user.role === 'ADMIN') {
      result.utilisateurs = await listUtilisateur(session.token)
      const [students, teachers] = await Promise.all([
        collection(session.token, 'eleves/archives'),
        collection(session.token, 'enseignants/archives'),
      ])
      result['eleves-archives'] = students
      result['enseignants-archives'] = teachers
      const studentIds = new Set(students.map(s => s.id))
      const teacherIds = new Set(teachers.map(t => t.id))
      for (const [path, ids, key] of [
        ['inscriptions', studentIds, 'eleve'], ['affectations', teacherIds, 'enseignant'],
      ] as const) {
        result[path + '-actifs'] = result[path].filter(row => !ids.has(row[key]))
        result[path + '-archives'] = result[path].filter(row => ids.has(row[key]))
      }
    }
    result.dashboard = [dashboardSchema.parse(await api('me/dashboard', session.token))]
    result.rendus = renduSchema.array().parse(await api('rendus', session.token)) as unknown as Data[string]
    if (session.user.role === 'ELEVE')
      result.statistiques = summarySchema.array().parse(
        await api('me/statistiques', session.token),
      ) as unknown as Data[string]
    return result
  }
}
