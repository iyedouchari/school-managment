import {
  Heading,
  Stats,
  Table,
  Panel,
  Empty,
  Link,
  muted,
  primary,
  design,
  useSchool,
} from '../../components/shared'
import { today, time, date, score } from '../../utils/school'
export function StudentDashboard() {
  const {
    d,
    profile,
    me,
    active,
    group,
    average,
    notes,
    ev,
    subject,
    course,
    attendance,
    room,
    upcoming,
    teacher,
  } = useSchool()
  const next = upcoming[0],
    tasks = d.ressources.filter(
      (r) => r.type === 'DEVOIR' && (!r.echeance || r.echeance >= today()),
    )
  return (
    <>
      <Heading
        i={34}
        title={'Bonjour, ' + profile}
        sub={group(active[0]) + ' • Matricule ' + (me?.matricule || '—')}
      />
      <Stats
        i={34}
        items={[
          [score(average(notes)), 'Toutes les périodes'],
          [
            time(next?.debut),
            next && subject(course(next)) + ' • Salle ' + room(next),
          ],
          [
            attendance.filter((x) => x.statut === 'ABSENT').length,
            'Absences enregistrées',
          ],
          [tasks.length, 'Échéances à venir'],
        ]}
      />
      <section className={design(34).sections[2]}>
        <Panel title="Notes récentes">
          <Table
            i={34}
            rows={[...notes]
              .sort((a, b) => ev(b)!.jour.localeCompare(ev(a)!.jour))
              .slice(0, 5)
              .map((n) => [
                subject(course(ev(n))) + ' — ' + ev(n)?.titre,
                date(ev(n)?.jour),
                n.valeur + ' / ' + ev(n)?.bareme,
              ])}
          />
          <Link className={primary} to="/eleve/notes">
            Mes notes →
          </Link>
        </Panel>
        <Panel title="Devoirs à venir & Ressources">
          {[...tasks, ...d.ressources.filter((r) => r.type === 'SUPPORT')]
            .slice(0, 6)
            .map((r) => (
              <Link
                key={r.id}
                to={
                  r.type === 'SUPPORT' ? '/eleve/ressources' : '/eleve/devoirs'
                }
              >
                <b>{r.titre}</b>
                <p className={muted}>
                  {subject(course(r))} • {teacher(course(r))}{' '}
                  {r.echeance && date(r.echeance)}
                </p>
              </Link>
            ))}
          {!d.ressources.length && <Empty />}
        </Panel>
      </section>
    </>
  )
}
