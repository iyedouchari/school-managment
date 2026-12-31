import { useState } from 'react'
import { Action, Panel, t, useSchool } from '../../../components/shared'
import { api, type RecordData } from '../../../api/axiosClient'
import { Editor } from '../../eleve/components/EleveForm'
import { show } from '../../../utils/labels'

export function Requests() {
  const { session, d, refresh, run, busy } = useSchool()
  const [edit, setEdit] = useState<{ path: string; row: RecordData } | null>(null)
  const requests = d.utilisateurs.filter(u => ['EN_ATTENTE', 'PREINSCRIT', 'REFUSE'].includes(String(u.etat)))
  const count = requests.filter(u => u.etat === 'EN_ATTENTE').length

  function decide(user: RecordData, action: string) {
    const motif = action === 'refuser' ? prompt('Motif du refus')?.trim() : null
    if (action === 'refuser' && !motif) return
    const question = action === 'valider'
      ? 'Accepter la demande de ' + user.email + ' et activer immédiatement son compte ?'
      : 'Identité et dossier vérifiés pour ' + user.email + ' ?'
    if (!confirm(question)) return
    run(async () => {
      const result = await api('auth/demandes/' + user.id + '/' + action, session.token, 'POST', { motif })
      if (result.code) prompt('Code à remettre au titulaire uniquement. Valable 24 h, à usage unique.', result.code)
      await refresh()
    }, action === 'valider' ? 'Compte activé. ' + user.email + ' peut maintenant se connecter.' : undefined)
  }

  return (
    <>
      <div className="flex flex-wrap justify-between gap-2">
        <h1 className={t.heading}>Demandes d'inscription ({count} en attente)</h1>
        <Action onClick={() => setEdit({ path: 'utilisateurs', row: { preinscription: true } })}>
          Préenregistrer
        </Action>
      </div>
      {requests.map(user => {
        const student = user.role === 'ELEVE'
        const path = student ? 'eleves' : 'enseignants'
        const relation = student ? 'inscriptions' : 'affectations'
        const key = student ? 'eleve' : 'enseignant'
        const file = d[path].find(r => r.utilisateur === user.id)
        const links = d[relation].filter(r => file && r[key] === file.id)
        const pending = user.etat === 'EN_ATTENTE'
        return (
          <Panel key={String(user.id)}>
            <h2>{user.prenom} {user.nom} · {user.role} · {user.email}</h2>
            <p>{user.etat === 'REFUSE' ? 'Refus : ' + user.motifRefus : pending ? 'En attente' : 'Préinscrit'}</p>
            {file && <p>Matricule {file.matricule} · {file.prenom} {file.nom} {file.specialite}</p>}
            {links.map(r => (
              <p key={String(r.id)}>
                {show(d, 'classes', d.classes.find(c => c.id === r.classe)!)} ·
                {student ? r.statut : show(d, 'matieres', d.matieres.find(m => m.id === r.matiere)!)}
              </p>
            ))}
            {user.etat !== 'REFUSE' && (
              <div className="flex flex-wrap gap-2">
                <Action outline onClick={() => setEdit({ path: 'utilisateurs', row: user })}>Vérifier l'identité</Action>
                <Action outline onClick={() => setEdit({ path, row: file || {
                  utilisateur: user.id, locked: 'utilisateur', nom: user.nom, prenom: user.prenom,
                } })}>Compléter le dossier</Action>
                {file && <Action outline onClick={() => setEdit({ path: relation, row: {
                  [key]: file.id, locked: key, ...(student ? { statut: 'ACTIVE' } : {}),
                } })}>{student ? 'Inscrire en classe' : 'Ajouter une affectation'}</Action>}
                {pending && <Action outline disabled={busy} onClick={() => decide(user, 'refuser')}>Refuser</Action>}
                <Action disabled={busy || !links.length} onClick={() => decide(user, pending ? 'valider' : 'code')}>
                  {pending ? 'Accepter et activer' : "Générer le code d'activation"}
                </Action>
              </div>
            )}
          </Panel>
        )
      })}
      {edit && <Editor path={edit.path} data={d} row={edit.row} close={() => setEdit(null)}
        save={async body => {
          const id = edit.row.id
          await api(edit.path + (id ? '/' + id : ''), session.token, id ? 'PUT' : 'POST', body)
          await refresh()
        }} />}
    </>
  )
}
