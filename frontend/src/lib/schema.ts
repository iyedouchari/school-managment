export const schema: Record<string, string> = {
  utilisateurs: 'email:s role:s actif:b',
  eleves: 'utilisateur:utilisateurs matricule:s nom:s prenom:s',
  enseignants:
    'utilisateur:utilisateurs matricule:s nom:s prenom:s specialite:s',
  'annees-scolaires': 'libelle:s debut:d fin:d cloture:b',
  periodes: 'annee:annees-scolaires nom:s debut:d fin:d cloture:b',
  niveaux: 'nom:s',
  filieres: 'nom:s',
  classes: 'annee:annees-scolaires niveau:niveaux filiere:filieres? nom:s',
  matieres: 'code:s nom:s',
  inscriptions: 'eleve:eleves classe:classes entree:d statut:s',
  affectations:
    'enseignant:enseignants classe:classes matiere:matieres coefficient:n',
  salles: 'numero:s capacite:i',
  seances: 'affectation:affectations salle:salles debut:t fin:t annulee:b',
  evaluations:
    'affectation:affectations periode:periodes titre:s type:s jour:d coefficient:n bareme:n',
  notes: 'evaluation:evaluations inscription:inscriptions valeur:n',
  absences: 'seance:seances inscription:inscriptions statut:s justification:s?',
  bulletins: 'inscription:inscriptions periode:periodes statut:s',
  ressources:
    'affectation:affectations titre:s type:s consignes:l? echeance:d? fichier:f?',
}
