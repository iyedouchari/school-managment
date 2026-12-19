import { useState } from 'react'
import { date, time, latest } from '../../../utils/school'
import {
  Action,
  Heading,
  Table,
  Panel,
  Pick,
  Pair,
  Link,
  Badge,
  Icon,
  muted,
  primary,
  useSchool,
} from '../../../components/shared'
export function Events({ grades = false }: { grades?: boolean }) {
  const { d, group, course, lessons, room, subject, attendance, pending } =
    useSchool()
  const query = new URLSearchParams(location.search)
  const [c, setC] = useState(Number(query.get('classe'))),
    [a, setA] = useState(Number(query.get('cours')))
  const i = grades ? 16 : 9
  const list = (
    grades ? latest(d.evaluations, 'jour') : latest(lessons, 'debut')
  ).filter(
    (x) => (!c || course(x)?.classe === c) && (!a || x.affectation === a),
  )
  return (
    <>
      <Heading
        i={i}
        title={grades && query.has('notes') ? 'Saisie des notes' : undefined}
        sub={
          grades
            ? 'Devoirs surveillés, interrogations et devoirs maison'
            : 'Sélectionnez une séance pour ouvrir le registre de présence.'
        }
      >
        {grades && (
          <Action
            icon="add"
            to={'/enseignant/evaluations/nouvelle?classe=' + c + '&cours=' + a}
          >
            Créer une évaluation
          </Action>
        )}
      </Heading>
      <Panel title={grades ? '' : 'Séances du jour & récentes'}>
        <Pair>
          <Pick
            all="Toutes les classes"
            rows={d.classes}
            set={(x) => {
              setC(x)
              setA(0)
            }}
            value={c}
          />
          <Pick
            all="Toutes les matières"
            rows={d.affectations.filter((x) => !c || x.classe === c)}
            format={(x) => subject(x) + ' • ' + group(x)}
            value={a}
            set={setA}
          />
        </Pair>
        <Table
          i={i}
          rows={list.map((r) => {
            if (grades)
              return [
                date(r.jour),
                <div>
                  {r.titre}
                  <p className={muted}>{subject(course(r))}</p>
                </div>,
                group(course(r)),
                r.type,
                '/' + r.bareme + ' • Coeff. ' + r.coefficient,
                <Badge warn={!!pending(r)}>
                  {pending(r) ? pending(r) + ' à saisir' : 'Complète'}
                </Badge>,
                <div className="flex gap-3 items-center justify-end">
                  <Link className={primary} to={r.id + '/notes'}>
                    Saisir les notes
                  </Link>
                  <Link
                    className={primary}
                    aria-label="Modifier"
                    to={r.id + '/modifier'}
                  >
                    <Icon name="edit" />
                  </Link>
                </div>,
              ]
            const done = attendance.some((x) => x.seance === r.id)
            return [
              date(r.debut) + ' • ' + time(r.debut) + '–' + time(r.fin),
              group(course(r)) + ' — ' + subject(course(r)),
              room(r),
              <Badge warn={!done}>{done ? 'Effectué' : 'À faire'}</Badge>,
              <Link className={primary} to={String(r.id)}>
                {done ? 'Consulter / modifier' : 'Faire l’appel'}
              </Link>,
            ]
          })}
        />
      </Panel>
    </>
  )
}
