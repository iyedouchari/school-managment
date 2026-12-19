import { number } from '../../../utils/school'
import {
  Heading,
  Table,
  Panel,
  Link,
  primary,
  useSchool,
} from '../../../components/shared'
export function Subjects() {
  const { d, get, group, subject, hours } = useSchool()
  return (
    <>
      <Heading
        i={21}
        sub="Affectations pédagogiques et volumes de cours de la semaine"
      />
      <Panel>
        <Table
          i={21}
          rows={d.affectations.map((a) => [
            get('matieres', a.matiere)?.code,
            subject(a),
            group(a),
            a.coefficient,
            number(hours(a)) + ' h',
            <Link
              className={primary}
              to={'/enseignant/evaluations?cours=' + a.id}
            >
              Évaluations →
            </Link>,
          ])}
        />
      </Panel>
    </>
  )
}
