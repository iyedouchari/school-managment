import { useState } from 'react'
import { score, match, mean, full } from '../../../utils/school'
import {
  Action,
  Heading,
  Search,
  Panel,
  Missing,
  useParams,
  useSchool,
} from '../../../components/shared'
import { EleveTable } from '../components/EleveTable'
import { useEleves } from '../hooks/useEleves'
export function ClassDetail() {
  const { d, grades, average, subject } = useSchool()
  const { active, get } = useEleves()
  const { id } = useParams(),
    c = get('classes', Number(id))
  const [q, set] = useState('')
  if (!c) return <Missing />
  const all = active.filter((i) => i.classe === c.id),
    rows = all.filter((i) => {
      const e = get('eleves', i.eleve)
      return match(q, full(e), e?.matricule)
    })
  const dest = '?classe=' + id
  return (
    <>
      <Heading
        i={15}
        title={c.nom + ' — Liste des élèves'}
        sub={
          all.length +
          ' élèves inscrits • ' +
          d.affectations
            .filter((a) => a.classe === c.id)
            .map(subject)
            .join(', ') +
          ' • Moyenne de classe : ' +
          score(
            mean(all.map((i) => average(grades(i.id))).filter(Number.isFinite)),
          )
        }
      >
        <Action outline to={'/enseignant/absences' + dest}>
          Faire l’appel
        </Action>
        <Action icon="edit_note" to={'/enseignant/evaluations' + dest}>
          Saisir des notes
        </Action>
      </Heading>
      <Panel
        extra={<Search q={q} set={set} placeholder="Nom ou matricule" />}
        title={rows.length + ' élèves affichés sur ' + all.length}
      >
        <EleveTable rows={rows} />
      </Panel>
    </>
  )
}
