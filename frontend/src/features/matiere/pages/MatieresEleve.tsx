import { useState } from 'react'
import { match, number, score } from '../../../utils/school'
import {
  Heading,
  Stats,
  Search,
  Link,
  Badge,
  Empty,
  t,
  design,
  muted,
  primary,
  useSchool,
} from '../../../components/shared'
export function MySubjects() {
  const {
    d,
    subject,
    teacher,
    profile,
    average,
    grades,
    hours,
    room,
    upcoming,
    group,
    active,
  } = useSchool()
  const [q, set] = useState(''),
    s = design(22)
  const rows = d.affectations.filter((a) => match(q, subject(a), teacher(a)))
  return (
    <>
      <Heading
        i={22}
        sub={
          group(active[0]) +
          ' • ' +
          d.affectations.length +
          ' enseignements suivis'
        }
      />
      <Stats
        i={22}
        items={[
          [d.affectations.length, profile],
          [
            number(d.affectations.reduce((v, a) => v + hours(a), 0)) + ' h',
            'Cette semaine',
          ],
          [
            d.affectations.reduce((v, a) => v + a.coefficient, 0),
            'Pondération des moyennes',
          ],
        ]}
      />
      <section className={s.sections[2]}>
        <Search
          q={q}
          set={set}
          placeholder="Rechercher une matière ou un enseignant"
        />
      </section>
      <section className={s.sections[3]}>
        {rows.map((a) => (
          <article className={s.articles[3]} key={a.id}>
            <div>
              <div className="flex justify-between">
                <Badge>{group(a)}</Badge>Coef. {a.coefficient}
              </div>
              <h3 className={t.h2 + ' mt-3'}>{subject(a)}</h3>
              <p>Enseignant : {teacher(a)}</p>
              <p className={muted}>
                {number(hours(a))} h / sem. • Salle{' '}
                {room(upcoming.find((s) => s.affectation === a.id))}
              </p>
            </div>
            <div className="flex flex-wrap justify-between gap-3">
              <b>{score(average(grades(0, 0, a.id)))}</b>
              <Link
                className={primary}
                to={'/eleve/notes?matiere=' + a.matiere}
              >
                Notes
              </Link>
              <Link
                className={primary}
                to={'/eleve/ressources?matiere=' + a.matiere}
              >
                Ressources
              </Link>
            </div>
          </article>
        ))}
      </section>
      {!rows.length && <Empty />}
    </>
  )
}
