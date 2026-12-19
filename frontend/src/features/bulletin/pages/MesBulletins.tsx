import { date, score, mention } from '../../../utils/school'
import {
  Action,
  Heading,
  Table,
  Stats,
  Panel,
  Link,
  Badge,
  Empty,
  t,
  design,
  muted,
  useSchool,
} from '../../../components/shared'
export function MyReports() {
  const { d, get, group, active, profile, period } = useSchool()
  const rows = [...d.bulletins].sort((a, b) =>
    get('periodes', b.periode)!.fin.localeCompare(
      get('periodes', a.periode)!.fin,
    ),
  )
  const recent = rows[0],
    year =
      get('periodes', recent?.periode)?.annee ||
      get('classes', active[0]?.classe)?.annee
  const periods = d.periodes.filter((x) => x.annee === year),
    older = rows.filter((b) => !periods.some((x) => x.id === b.periode))
  return (
    <>
      <Heading i={18} sub={profile + ' • ' + group(active[0])} />
      <Stats
        i={18}
        items={[
          [rows.length],
          [score(recent?.moyenne), period(recent?.periode)],
          [mention(recent?.moyenne)],
        ]}
      />
      <section className={design(18).sections[2]}>
        <h2 className={t.h2}>
          Année scolaire {get('annees-scolaires', year)?.libelle}
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          {periods.map((p) => {
            const b = rows.find((r) => r.periode === p.id)
            return (
              <article key={p.id} className={design(18).articles[3] || t.panel}>
                <div>
                  <Badge warn={!b}>{b ? 'Publié' : 'À venir'}</Badge>
                  <h3 className={t.h2}>{p.nom}</h3>
                  <p className={muted}>
                    {date(p.debut)} – {date(p.fin)}
                  </p>
                  <p className={t.heading}>{score(b?.moyenne)}</p>
                </div>
                {b ? (
                  <Action to={String(b.id)} icon="visibility">
                    Consulter le bulletin
                  </Action>
                ) : (
                  <Action disabled outline>
                    Non disponible
                  </Action>
                )}
              </article>
            )
          })}
        </div>
        {!periods.length && <Empty />}
      </section>
      {!!older.length && (
        <Panel title="Archives">
          <Table
            i={18}
            rows={older.map((b) => [
              period(b.periode),
              date(b.publication),
              score(b.moyenne),
              mention(b.moyenne),
              <Link to={String(b.id)}>Consulter</Link>,
            ])}
          />
        </Panel>
      )}
    </>
  )
}
