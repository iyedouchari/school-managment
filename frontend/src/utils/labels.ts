import { schema } from '../lib/schema'
import type { Data, RecordData } from '../api/axiosClient'
export const names: Record<string, string> = {
  dashboard: 'Vue d’ensemble',
  utilisateurs: 'Utilisateurs',
  eleves: 'Élèves',
  enseignants: 'Enseignants',
  'annees-scolaires': 'Années scolaires',
  periodes: 'Périodes',
  niveaux: 'Niveaux',
  filieres: 'Filières',
  classes: 'Classes',
  matieres: 'Matières',
  inscriptions: 'Inscriptions',
  affectations: 'Affectations',
  salles: 'Salles',
  seances: 'Emploi du temps',
  evaluations: 'Évaluations',
  notes: 'Notes',
  absences: 'Assiduité',
  bulletins: 'Bulletins',
  ressources: 'Supports et devoirs',
  profil: 'Mon profil',
  password: 'Mot de passe',
  previous: 'Mot de passe actuel',
  actif: 'Compte actif',
  prenom: 'Prénom',
  debut: 'Début',
  cloture: 'Clôturé',
  jour: 'Date',
  annulee: 'Annulée',
  bareme: 'Barème',
  echeance: 'Échéance',
  entree: 'Date d’entrée',
  libelle: 'Libellé',
  specialite: 'Spécialité',
  capacite: 'Capacité',
  numero: 'Numéro',
  moyenne: 'Moyenne / 20',
  details: 'Détail',
  fichier: 'Document PDF',
  role: 'Rôle',
  email: 'Adresse e-mail',
  annee: 'Année',
  eleve: 'Élève',
  matiere: 'Matière',
  filiere: 'Filière',
  seance: 'Séance',
  evaluation: 'Évaluation',
  periode: 'Période',
}
export const label = (k: string) => names[k] || k[0].toUpperCase() + k.slice(1)
export const fields = (path: string) =>
  schema[path].split(' ').map((s) => {
    const [key, type] = s.replace('?', '').split(':')
    return { key, type, required: !s.endsWith('?') }
  })
export function show(data: Data, path: string, r: RecordData): string {
  const keys: Record<string, string[]> = {
    utilisateurs: ['email'],
    eleves: ['prenom', 'nom', 'matricule'],
    enseignants: ['prenom', 'nom', 'matricule'],
    classes: ['nom', 'annee'],
    inscriptions: ['eleve', 'classe'],
    affectations: ['matiere', 'classe', 'enseignant'],
    evaluations: ['titre', 'affectation', 'periode', 'bareme'],
    seances: ['debut', 'affectation', 'salle'],
    periodes: ['nom', 'annee'],
    salles: ['numero'],
    'annees-scolaires': ['libelle'],
  }
  return (keys[path] || ['nom'])
    .map((k) => format(data, fields(path).find((f) => f.key === k)!.type, r[k]))
    .join(' · ')
}
export function format(
  data: Data,
  type: string,
  v: RecordData[string],
): string {
  if (v == null) return '—'
  if (schema[type]) {
    const row = data[type]?.find((x) => x.id === v)
    return row ? show(data, type, row) : '#' + v
  }
  if (type === 'b') return v ? 'Oui' : 'Non'
  if (type === 't') return String(v).replace('T', ' ').slice(0, 16)
  return String(v)
}
