import { useState } from 'react'
import {
  Heading,
  Stats,
  Table,
  Action,
  Panel,
  Empty,
  Link,
  Pick,
  Badge,
  t,
  muted,
  primary,
  design,
  useSchool,
} from '../../components/shared'
import { time, date, full, mean, score, rate } from '../../utils/school'
function Bar({
  label,
  value,
  total,
  caption,
}: {
  label: string
  value: number
  total: number
  caption: string
}) {
  return (
    <div>
      <div className="flex justify-between gap-2 mb-2">
        <span>{label}</span>
        <b className="font-mono">{caption}</b>
      </div>
      <div className="h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high">
        <div
          className="h-full rounded-full bg-light-primary dark:bg-dark-primary"
          style={{ width: (total ? (100 * value) / total : 0) + '%' }}
        />
      </div>
    </div>
  )
}
export function AdminDashboard() {
  const {
    d,
    current,
    grades,
    averages,
    period,
    upcoming,
    group,
    subject,
    room,
    course,
    active,
  } = useSchool()
  const [p, set] = useState(current?.id || 0)
  const ns = grades(0, p),
    scores = averages(ns),
    reports = d.bulletins.filter((b) => !p || b.periode === p)
  const evaluations = d.evaluations.filter((e) => !p || e.periode === p)
  const entered = new Set(ns.map((n) => n.evaluation)).size
  const published = reports.filter((b) => b.statut === 'PUBLIE').length
  const { presents, retards, absences } = d.dashboard[0]
  const months = [...new Set(d.inscriptions.map((i) => i.entree.slice(0, 7)))]
    .sort()
    .slice(-6)
  const s = design(32)
  return (
    <>
      <Heading i={32} sub="Vue globale de la scolarité">
        <Action outline to="/admin/bulletins">
          Générer les bulletins
        </Action>
      </Heading>
      <Link to="/admin/demandes" className={t.link}>
        Demandes d'inscription en attente ({d.utilisateurs.filter(u => u.etat === 'EN_ATTENTE').length})
      </Link>
      <Stats
        i={32}
        items={[
          [d.eleves.length, active.length + ' inscriptions actives'],
          [
            d.enseignants.length,
            new Set(d.affectations.map((a) => a.enseignant)).size + ' affectés',
          ],
          [
            d.classes.length,
            d.niveaux.length + ' niveaux • ' + d.filieres.length + ' filières',
          ],
          [d.matieres.length, 'Programme scolaire'],
          [rate(presents + retards, presents + retards + absences), 'Séances renseignées'],
        ]}
      />
      <section className={s.sections[2]}>
        <Panel
          title="Évolution des inscriptions"
          className="lg:col-span-2"
          extra={<Badge>{d.inscriptions.length} inscriptions</Badge>}
        >
          <p className={muted}>Effectifs cumulés par mois</p>
          {months.length ? (
            <div className="flex h-44 gap-4 items-end">
              {months.map((m) => {
                const count = d.inscriptions.filter(
                  (x) => x.entree.slice(0, 7) <= m,
                ).length
                return (
                  <div
                    key={m}
                    className="flex flex-1 h-full flex-col items-center justify-end gap-2 text-label-sm"
                  >
                    {count}
                    <div
                      className="bg-light-primary dark:bg-dark-primary rounded-t w-full max-w-[56px]"
                      style={{
                        height: (count / d.inscriptions.length) * 70 + '%',
                      }}
                    />
                    {m}
                  </div>
                )
              })}
            </div>
          ) : (
            <Empty />
          )}
        </Panel>
        <Panel title="Répartition par niveau">
          {d.niveaux.map((n) => {
            const classes = d.classes.filter((c) => c.niveau === n.id),
              count = active.filter((i) =>
                classes.some((c) => c.id === i.classe),
              ).length
            return (
              <Bar
                key={n.id}
                label={n.nom + ' (' + classes.length + ' classes)'}
                value={count}
                total={active.length}
                caption={String(count)}
              />
            )
          })}
          {!d.niveaux.length && <Empty />}
          <Link to="/admin/absences" className={primary}>
            Absences et retards →
          </Link>
        </Panel>
      </section>
      <section className={s.sections[3]}>
        <Panel
          className="lg:col-span-2"
          title="Statistiques pédagogiques"
          extra={
            <Pick
              rows={d.periodes}
              value={p}
              set={set}
              all="Toutes les périodes"
            />
          }
        >
          <p>
            Moyenne globale : <b>{score(mean(scores))}</b>
          </p>
          <div className="grid sm:grid-cols-3 gap-gutter-md">
            {[
              [
                'Taux de réussite (≥ 10/20)',
                rate(scores.filter((x) => x >= 10).length, scores.length),
              ],
              [
                'Mentions (≥ 14/20)',
                rate(scores.filter((x) => x >= 14).length, scores.length),
              ],
              ['Évaluations saisies', entered + ' / ' + evaluations.length],
            ].map(([label, v]) => (
              <div
                key={label}
                className="rounded p-3 bg-light-surface-container-low dark:bg-dark-surface-container-high"
              >
                <p className={muted}>{label}</p>
                <strong className={t.h2}>{v}</strong>
              </div>
            ))}
          </div>
          {d.matieres.map((m) => {
            const values = averages(
              ns.filter((n) =>
                d.evaluations.some(
                  (e) => e.id === n.evaluation && course(e)?.matiere === m.id,
                ),
              ),
            )
            return values.length ? (
              <Bar
                key={m.id}
                label={m.nom}
                value={mean(values)}
                total={20}
                caption={score(mean(values))}
              />
            ) : null
          })}
          <Link className={primary} to="/admin/notes">
            Consulter les notes →
          </Link>
        </Panel>
        <Panel title="Publication des bulletins">
          <p className={muted}>{p ? period(p) : 'Toutes les périodes'}</p>
          <Bar
            label="Publiés"
            value={published}
            total={reports.length}
            caption={published + ' / ' + reports.length}
          />
          <p>{reports.filter((b) => b.statut === 'BROUILLON').length} brouillons / {reports.filter((b) => b.statut === 'VALIDE').length} validés</p>
          <Link to="/admin/bulletins" className={primary}>
            Ouvrir les bulletins →
          </Link>
        </Panel>
      </section>
      <section className={s.sections[4]}>
        <Panel title="Activités récentes">
          {[...d.inscriptions]
            .reverse()
            .slice(0, 4)
            .map((i) => (
              <div key={i.id}>
                Inscription • {group(i)}
                <p className={muted}>
                  {date(i.entree)} ·{' '}
                  {full(d.eleves.find((e) => e.id === i.eleve))}
                </p>
              </div>
            ))}
          {!d.inscriptions.length && <Empty />}
        </Panel>
        <Panel title="Prochaines séances">
          <Table
            i={32}
            rows={upcoming
              .slice(0, 4)
              .map((x) => [
                date(x.debut) + ' ' + time(x.debut),
                group(course(x)) + ' • ' + subject(course(x)),
                room(x),
              ])}
          />
        </Panel>
      </section>
    </>
  )
}
