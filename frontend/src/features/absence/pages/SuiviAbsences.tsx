import { useState } from 'react'
import { type Row, date, time, match, full, rate } from '../../../utils/school'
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
  const { d, attendance, student, lesson, subject, group, course, presence } =
    useSchool()
  const [q, setQ] = useState(''),
    [c, setC] = useState(0),
    [m, setM] = useState(0),
    [tab, set] = useState(0),
    [from, start] = useState(''),
    [to, end] = useState('')
  const rows = attendance
    .filter((x) => {
      const s = lesson(x)!,
        a = course(s)
      return (
        match(q, full(student(x)), student(x)?.matricule) &&
        (!c || a?.classe === c) &&
        (!m || a?.matiere === m) &&
        (!from || s.debut >= from) &&
        (!to || s.debut.slice(0, 10) <= to)
      )
    })
    .sort((a, b) => lesson(b)!.debut.localeCompare(lesson(a)!.debut))
  const abs = rows.filter((x) => x.statut === 'ABSENT'),
    late = rows.filter((x) => x.statut === 'RETARD'),
    excused = abs.filter((x) => x.justification)
  const week = (xs: Row[]) =>
    xs.filter((x) => {
      const diff = Date.now() - Date.parse(lesson(x)!.debut)
      return diff >= 0 && diff < 604800000
    }).length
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
                [week(abs)],
                [week(late)],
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
              rows={d.classes}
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
            const s = lesson(r)!,
              a = course(s),
              kind = r.statut === 'RETARD' ? 'Retard' : 'Absence'
            return personal
              ? [
                  date(s.debut),
                  time(s.debut) + ' – ' + time(s.fin),
                  subject(a),
                  kind,
                  <Badge warn={!r.justification}>
                    {r.justification ? 'Justifié' : 'Non justifié'}
                  </Badge>,
                  r.justification || '—',
                ]
              : [
                  date(s.debut) + ' • ' + time(s.debut),
                  full(student(r)),
                  group(a),
                  subject(a),
                  <Badge warn={!r.justification}>{kind}</Badge>,
                  r.justification || 'En attente',
                ]
          })}
        />
      </Panel>
    </>
  )
}
