import { date, time, number } from '../../../utils/school'
import {
  Heading,
  Link,
  Empty,
  t,
  design,
  muted,
  primary,
  useSchool,
} from '../../../components/shared'
export function Classes() {
  const {
    d,
    group,
    subject,
    upcoming,
    course,
    room,
    active,
    presence,
    attendance,
    lesson,
    average,
    notes,
    ev,
  } = useSchool()
  const s = design(19)
  return (
    <>
      <Heading
        i={19}
        sub={
          d.classes.length + ' classes • ' + d.eleves.length + ' élèves suivis'
        }
      />
      <section className={s.sections[1]}>
        {d.classes.map((c) => {
          const next = upcoming.find((x) => course(x)?.classe === c.id)
          return (
            <article className={s.articles[0]} key={c.id}>
              <div>
                <h2 className={t.h2}>{c.nom}</h2>
                <p className={muted}>
                  {d.affectations
                    .filter((a) => a.classe === c.id)
                    .map(subject)
                    .join(' • ')}
                </p>
              </div>
              <div
                className={
                  s.inner[1].length
                    ? 'grid grid-cols-3 gap-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container-high p-4'
                    : ''
                }
              >
                {['Effectif', 'Moyenne', 'Assiduité'].map((label, j) => (
                  <div key={label}>
                    <p className={muted}>{label}</p>
                    <b>
                      {
                        [
                          active.filter((i) => i.classe === c.id).length,
                          number(
                            average(
                              notes.filter(
                                (n) => course(ev(n))?.classe === c.id,
                              ),
                            ),
                          ),
                          presence(
                            attendance.filter(
                              (a) => course(lesson(a))?.classe === c.id,
                            ),
                          ),
                        ][j]
                      }
                    </b>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <p className={muted}>
                  Prochain cours :{' '}
                  {next
                    ? date(next.debut) +
                      ' ' +
                      time(next.debut) +
                      ' (' +
                      room(next) +
                      ')'
                    : '—'}
                </p>
                <Link className={primary} to={String(c.id)}>
                  Voir les élèves →
                </Link>
              </div>
            </article>
          )
        })}
      </section>
      {!d.classes.length && <Empty />}
    </>
  )
}
