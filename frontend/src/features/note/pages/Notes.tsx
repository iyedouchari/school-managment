import { useState } from 'react'
import {
  date,
  number,
  score,
  match,
  mean,
  full,
  latest,
  rate,
  mention,
} from '../../../utils/school'
import {
  Action,
  Heading,
  Table,
  Stats,
  Search,
  Panel,
  Pick,
  Field,
  Link,
  Badge,
  Empty,
  Missing,
  t,
  design,
  muted,
  primary,
  useParams,
  useSchool,
} from '../../../components/shared'
export function Results({
  detail = false,
  personal = false,
}: {
  detail?: boolean
  personal?: boolean
}) {
  const {
    d,
    ev,
    course,
    get,
    subject,
    group,
    teacher,
    period,
    average,
    averages,
    grades,
    gradeCourses,
    student,
    me,
    current,
    session,
  } = useSchool()
  const { eleveId } = useParams()
  const [q, setQ] = useState(''),
    [c, setC] = useState(0)
  const [m, setM] = useState(
    Number(new URLSearchParams(location.search).get('matiere')),
  )
  const pupil = personal ? me : get('eleves', Number(eleveId))
  const regs = d.inscriptions.filter((i) => !pupil || i.eleve === pupil.id)
  const periods = d.periodes.filter(
    (p) =>
      !personal ||
      regs.some((i) => get('classes', i.classe)?.annee === p.annee) ||
      grades(0, p.id).length > 0,
  )
  const [p, setP] = useState(
    Number(new URLSearchParams(location.search).get('periode')) ||
      (personal
        ? (
            periods.find((x) => x.id === current?.id) ||
            latest(periods, 'debut')[0]
          )?.id
        : 0) ||
      0,
  )
  const ns = grades(0, p).filter(
    (n) =>
      regs.some((i) => i.id === n.inscription) &&
      (!c || course(ev(n))?.classe === c) &&
      (!m || course(ev(n))?.matiere === m) &&
      match(q, full(student(n)), student(n)?.matricule),
  )
  const ids = [...new Set(ns.map((n) => n.inscription))]
  const avgs = averages(ns)
  const periodSelect = (
    <Pick
      all={personal ? 'Choisir une période' : 'Toutes les périodes'}
      rows={periods}
      value={p}
      set={setP}
      format={(x) => x.nom + ' • ' + get('annees-scolaires', x.annee)?.libelle}
    />
  )
  const subjectSelect = (
    <Pick
      all="Toutes les matières"
      rows={d.matieres.filter(
        (m) => !personal || gradeCourses.some((a) => a.matiere === m.id),
      )}
      value={m}
      set={setM}
    />
  )
  if (!detail && !personal)
    return (
      <>
        <Heading i={4} sub="Supervision académique en lecture seule">
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-label-sm">
            <span className="material-symbols-outlined">visibility</span>
            Supervision sans modification directe
          </span>
        </Heading>
        <Stats
          i={4}
          items={[
            [score(mean(avgs))],
            [new Set(ns.map((n) => n.evaluation)).size],
            [
              rate(avgs.filter((x) => x >= 10).length, avgs.length),
              'Moyenne ≥ 10/20',
            ],
            [avgs.filter((x) => x < 8.5).length, 'Moyenne < 8,50 / 20'],
          ]}
        />
        <section className={design(4).sections[2]}>
          <Field label="Rechercher un élève">
            <Search q={q} set={setQ} placeholder="Nom, prénom ou matricule" />
          </Field>
          <Field label="Classe">
            <Pick
              rows={d.classes}
              value={c}
              set={setC}
              all="Toutes les classes"
            />
          </Field>
          <Field label="Matière">{subjectSelect}</Field>
          <Field label="Période">{periodSelect}</Field>
          <Action
            outline
            onClick={() => {
              setC(0)
              setQ('')
              setM(0)
              setP(0)
            }}
          >
            Réinitialiser
          </Action>
        </section>
        <Panel
          title="Synthèse des notes par élève"
          extra={ids.length + ' résultats affichés'}
        >
          <Table
            i={4}
            rows={ids.map((id, j) => {
              const ins = get('inscriptions', id)!,
                e = get('eleves', ins.eleve)!,
                v = avgs[j]
              return [
                e.matricule,
                full(e),
                group(ins),
                ns.filter((n) => n.inscription === id).length,
                score(v),
                <Badge warn={v < 10}>{mention(v)}</Badge>,
                <Link
                  className={primary}
                  to={e.id + '?periode=' + p + '&matiere=' + m}
                >
                  Consulter le relevé →
                </Link>,
              ]
            })}
          />
        </Panel>
      </>
    )
  if (!pupil)
    return personal ? (
      <Empty>Votre profil élève est en attente d’activation.</Empty>
    ) : (
      <Missing />
    )
  const report = d.bulletins.find(
    (x) => regs.some((r) => r.id === x.inscription) && (!p || x.periode === p),
  )
  const summary = d.statistiques?.find(
    (s) => s.periode === p && ids.includes(s.inscription),
  )
  const courses = gradeCourses
    .filter((a) => ns.some((n) => ev(n)?.affectation === a.id))
    .map((a) => {
      const mine = average(ns.filter((n) => ev(n)?.affectation === a.id))
      const cls = personal
        ? summary?.subjects[a.id]?.classe
        : mean(averages(grades(0, p, a.id)))
      return { a, mine, cls }
    })
    .sort((a, b) => b.mine - a.mine)
  const title = full(pupil),
    info = regs.map(group).join(', ') + ' • Matricule ' + pupil.matricule
  const button = report ? (
    <Link
      className={primary}
      to={'/' + session.user.role.toLowerCase() + '/bulletins/' + report.id}
    >
      Voir le bulletin →
    </Link>
  ) : null
  return (
    <>
      {personal ? (
        <>
          <Heading i={23} sub={title + ' • ' + info}>
            {periodSelect}
            {button}
          </Heading>
          <Stats
            i={23}
            items={[
              [
                score(average(ns)),
                'Moyenne de classe : ' + score(summary?.classe),
              ],
              [
                summary?.rang ? summary.rang + ' / ' + summary.effectif : '—',
                'Sur la période',
              ],
              [ns.length],
              [score(courses[0]?.mine), subject(courses[0]?.a)],
            ]}
          />
          <Panel title={'Moyennes par matière • ' + period(p)}>
            <Table
              i={23}
              rows={courses.map(({ a, mine, cls }) => [
                subject(a),
                teacher(a),
                a.coefficient,
                score(mine),
                score(cls),
                number(mine - cls),
              ])}
            />
          </Panel>
        </>
      ) : (
        <>
          <section className={design(7).sections[0]}>
            <div>
              <h1 className={t.heading}>{title}</h1>
              <p className={muted}>{info}</p>
            </div>
            <div>
              Moyenne générale <b>{score(average(ns))}</b>
            </div>
            {periodSelect}
            {button}
          </section>
          <section className={design(7).sections[1]}>
            {courses.map(({ a, mine, cls }) => (
              <article key={a.id} className={design(7).articles[0]}>
                <div className="flex justify-between">
                  {subject(a)}
                  <Badge>Coeff. {a.coefficient}</Badge>
                </div>
                <p className={t.heading}>{score(mine)}</p>
                <span className={muted}>
                  Classe : {number(cls)} • {teacher(a)}
                </span>
              </article>
            ))}
          </section>
        </>
      )}
      <Panel title="Détail des évaluations" extra={subjectSelect}>
        <Table
          i={personal ? 23 : 7}
          index={personal ? 1 : 0}
          rows={[...ns]
            .sort((a, b) => (ev(b)?.jour ?? '').localeCompare(ev(a)?.jour ?? ''))
            .map((n) => {
              const e = ev(n)!
              return [
                date(e.jour),
                subject(course(e)),
                e.titre,
                e.type,
                e.coefficient,
                n.valeur + ' / ' + e.bareme,
                ...(personal ? [n.commentaire || '—'] : []),
              ]
            })}
        />
      </Panel>
    </>
  )
}
