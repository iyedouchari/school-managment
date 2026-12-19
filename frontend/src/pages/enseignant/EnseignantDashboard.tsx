import {
  Heading,
  Stats,
  Table,
  Action,
  Panel,
  Empty,
  Link,
  Badge,
  muted,
  primary,
  design,
  useSchool,
} from '../../components/shared'
import { today, time, date, latest } from '../../utils/school'
export function TeacherDashboard() {
  const {
    d,
    profile,
    lessons,
    upcoming,
    roster,
    course,
    group,
    room,
    subject,
    pending,
    presence,
    attendance,
  } = useSchool()
  const day = lessons.filter((s) => s.debut.startsWith(today())),
    next = upcoming.filter((s) => day.includes(s))
  return (
    <>
      <Heading
        i={33}
        title={'Bonjour, ' + profile}
        sub={
          date(today()) +
          ' • Vous avez ' +
          day.length +
          ' séance(s) aujourd’hui.'
        }
      >
        <Action outline to="/enseignant/absences">
          Faire l’appel
        </Action>
        <Action icon="add" to="/enseignant/evaluations/nouvelle">
          Créer une évaluation
        </Action>
      </Heading>
      <Stats
        i={33}
        items={[
          [d.classes.length, d.eleves.length + ' élèves suivis'],
          [day.length, next.length ? 'Prochaine à ' + time(next[0].debut) : ''],
          [
            d.evaluations.reduce((v, e) => v + pending(e), 0),
            'Toutes les évaluations',
          ],
          [presence(attendance), 'Sur vos classes'],
        ]}
      />
      <section className={design(33).sections[2]}>
        <Panel title="Prochains cours aujourd’hui">
          {next.map((s) => (
            <Link
              to={'/enseignant/absences/' + s.id}
              key={s.id}
              className="flex justify-between gap-2"
            >
              <div>
                {group(course(s))} — {subject(course(s))}
                <p className={muted}>
                  Salle {room(s)} • {roster(course(s)).length} élèves
                </p>
              </div>
              <b>
                {time(s.debut)} – {time(s.fin)}
              </b>
            </Link>
          ))}
          {!next.length && <Empty />}
        </Panel>
        <Panel title="Évaluations récentes">
          <Table
            i={33}
            rows={latest(d.evaluations, 'jour')
              .slice(0, 6)
              .map((e) => [
                <Link
                  className={primary}
                  to={'/enseignant/evaluations/' + e.id + '/notes'}
                >
                  {e.titre}
                </Link>,
                group(course(e)),
                <Badge warn={!!pending(e)}>
                  {pending(e) ? pending(e) + ' à saisir' : 'Complète'}
                </Badge>,
              ])}
          />
        </Panel>
      </section>
    </>
  )
}
