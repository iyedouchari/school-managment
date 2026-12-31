import { useState } from 'react'
import { date, time, match, full, rate } from '../../../utils/school'
import {
  Heading,
  Table,
  Stats,
  Search,
  Panel,
  Pick,
  Field,
  Badge,
  t,
  design,
  useSchool,
  Tabs,
} from '../../../components/shared'
export function Attendance({ personal = false }: { personal?: boolean }) {
  const { d, get, attendance, student, lesson, group, course, presence } =
    useSchool()
  const activeYear = d['annees-scolaires'].find((y) => y.actif)
  const [q, setQ] = useState(''),
    [c, setC] = useState(0),
    [m, setM] = useState(0),
    [tab, set] = useState(0),
    [from, start] = useState(''),
    [to, end] = useState('')
  const rows = attendance
    .filter((x) => {
      const s = lesson(x) ?? x,
        a = course(s),
        cls = a ? get('classes', a.classe) : undefined
      return (
        (personal || !activeYear || cls?.annee === activeYear.id) &&
        match(q, full(student(x)), student(x)?.matricule) &&
        (!c || a?.classe === c) &&
        (!m || a?.matiere === m) &&
        (!from || s.debut >= from) &&
        (!to || s.debut.slice(0, 10) <= to)
      )
    })
    .sort((a, b) => b.debut.localeCompare(a.debut))
  const abs = rows.filter((x) => x.statut === 'ABSENT' || x.statut === 'JUSTIFIE'),
    late = rows.filter((x) => x.statut === 'RETARD'),
    excused = abs.filter((x) => x.statut === 'JUSTIFIE' || x.justification?.trim())
  const events = rows.filter((x) => x.statut !== 'PRESENT'),
    list = tab === 1 ? abs : tab === 2 ? late : events
  const i = personal ? 17 : 31
  return (
    <>
      <Heading
        i={i}
        sub={
          personal
            ? 'Suivi d’assiduité'
            : 'Contrôle d’assiduité par élève, classe et matière'
        }
      />
      <Stats
        i={i}
        items={
          personal
            ? [
                [abs.length],
                [
                  excused.length,
                  rate(excused.length, abs.length) + ' régularisées',
                ],
                [abs.length - excused.length],
                [late.length],
              ]
            : [
                [presence(rows)],
                [abs.length],
                [late.length],
                [abs.length - excused.length],
              ]
        }
      />
      {personal ? (
        <div className={design(17).sections[2]}>
          Pour tout nouveau justificatif d’absence, contactez la vie scolaire.
        </div>
      ) : (
        <section className={design(31).sections[2]}>
          <Field label="Élève">
            <Search q={q} set={setQ} />
          </Field>
          <Field label="Classe">
            <Pick
              rows={d.classes.filter((x) => !activeYear || x.annee === activeYear.id)}
              value={c}
              set={setC}
              all="Toutes les classes"
            />
          </Field>
          <Field label="Matière">
            <Pick
              rows={d.matieres}
              value={m}
              set={setM}
              all="Toutes les matières"
            />
          </Field>
          <Field label="Du">
            <input
              type="date"
              value={from}
              className={t.field}
              onChange={(e) => start(e.target.value)}
            />
          </Field>
          <Field label="Au">
            <input
              type="date"
              className={t.field}
              value={to}
              onChange={(e) => end(e.target.value)}
            />
          </Field>
        </section>
      )}
      <Panel
        title={
          personal
            ? 'Historique d’assiduité'
            : 'Registre récent des absences et retards'
        }
        extra={
          <Tabs
            items={[
              'Tous (' + events.length + ')',
              'Absences (' + abs.length + ')',
              'Retards (' + late.length + ')',
            ]}
            value={tab}
            set={set}
          />
        }
      >
        <Table
          i={i}
          rows={list.map((r) => {
            const s = lesson(r) ?? r,
              a = course(s),
              kind = r.statut === 'RETARD' ? 'Retard' : 'Absence'
            const justified = r.statut === 'JUSTIFIE' || !!r.justification?.trim()
            return personal
              ? [
                  date(s.debut),
                  time(s.debut) + ' – ' + time(s.fin),
                  r.matiere,
                  kind,
                  <Badge warn={!justified}>
                    {justified ? 'Justifié' : 'Non justifié'}
                  </Badge>,
                  r.justification || '—',
                ]
              : [
                  date(s.debut) + ' • ' + time(s.debut),
                  full(student(r)),
                  group(a),
                  r.matiere,
                  <Badge warn={!justified}>{kind}</Badge>,
                  r.justification || (justified ? 'Justifi\u00e9' : 'En attente'),
                ]
          })}
        />
      </Panel>
    </>
  )
}
