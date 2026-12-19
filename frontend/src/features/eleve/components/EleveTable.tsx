import { type Row, score, full } from '../../../utils/school'
import { Table, useSchool } from '../../../components/shared'
import { useEleves } from '../hooks/useEleves'

export function EleveTable({ rows }: { rows: Row[] }) {
  const { contacts, get } = useEleves()
  const { average, grades, attendance } = useSchool()
  return (
    <Table
      i={15}
      headers={['Matricule', 'Élève', 'Email', 'Moyenne', 'Absences']}
      rows={rows.map((i) => {
        const e = get('eleves', i.eleve)
        return [
          e?.matricule,
          full(e),
          contacts[i.eleve] || '—',
          score(average(grades(i.id))),
          attendance.filter(
            (a) => a.inscription === i.id && a.statut === 'ABSENT',
          ).length,
        ]
      })}
    />
  )
}
