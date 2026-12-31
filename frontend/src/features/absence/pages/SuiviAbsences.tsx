import { useState } from 'react'
import { api } from '../../../api/axiosClient'
import { type Row, date, time, match, full, rate } from '../../../utils/school'
import {
  Action,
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
  muted,
  primary,
  useSchool,
  Tabs,
} from '../../../components/shared'
export function Attendance({ personal = false }: { personal?: boolean }) {
  const { d, get, attendance, lessons, student, lesson, group, course, subject, room, teacher, presence, run, session, busy } =
    useSchool()
  const activeYear = d['annees-scolaires'].find((y) => y.actif)
  const [y, setY] = useState(activeYear?.id || 0),
    [p, setP] = useState(0),
    [q, setQ] = useState(''),
    [c, setC] = useState(0),
    [m, setM] = useState(0),
    [ens, setEns] = useState(0),
    [tab, set] = useState(0),
    [seanceTab, setSeanceTab] = useState(0),
    [selectedSeance, setSelectedSeance] = useState(0),
    [from, start] = useState(''),
    [to, end] = useState('')
  const periodObj = p ? get('periodes', p) : undefined
  const matchesFilters = (s: Row) => {
    const a = course(s),
      cls = a ? get('classes', a.classe) : undefined,
      day = s.debut.slice(0, 10)
    return (
      (personal || !y || cls?.annee === y) &&
      (!periodObj || (day >= periodObj.debut && day <= periodObj.fin)) &&
      (!c || a?.classe === c) &&
      (!m || a?.matiere === m) &&
      (!ens || a?.enseignant === ens) &&
      (!from || day >= from) &&
      (!to || day <= to)
    )
  }
  const rows = attendance
    .filter((x) => {
      const s = lesson(x) ?? x
      return (
        matchesFilters(s) &&
        match(q, full(student(x)), student(x)?.matricule) &&
        (!selectedSeance || x.seance === selectedSeance)
      )
    })
    .sort((a, b) => b.debut.localeCompare(a.debut))
  const abs = rows.filter((x) => x.statut === 'ABSENT' || x.statut === 'JUSTIFIE'),
    late = rows.filter((x) => x.statut === 'RETARD'),
    excused = abs.filter((x) => x.statut === 'JUSTIFIE' || x.justification?.trim())
  const events = rows.filter((x) => selectedSeance || x.statut !== 'PRESENT'),
    list = tab === 1 ? abs : tab === 2 ? late : events
  const filteredSeances = lessons
    .filter((s) => matchesFilters(s))
    .sort((a, b) => b.debut.localeCompare(a.debut))
  const seanceRows = filteredSeances.filter((s) => {
    const hasCall = attendance.some((x) => x.seance === s.id)
    return seanceTab === 0 ? true : seanceTab === 1 ? !hasCall : hasCall
  })
  const i = personal ? 17 : 31
  return (
    <>
      <Heading
        i={i}
        sub={
          personal
            ? 'Suivi d’assiduité'
            : 'Contrôle d’assiduité par année, période, classe, matière, enseignant et élève'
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
          <Field label="Année scolaire">
            <Pick
              rows={d['annees-scolaires']}
              format={(x) => x.libelle}
              value={y}
              set={(v) => {
                setY(v)
                setP(0)
                setC(0)
              }}
              all="Toutes les années"
            />
          </Field>
          <Field label="Période">
            <Pick
              rows={d.periodes.filter((x) => !y || x.annee === y)}
              value={p}
              set={setP}
              all="Toutes les périodes"
            />
          </Field>
          <Field label="Classe">
            <Pick
              rows={d.classes.filter((x) => !y || x.annee === y)}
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
          <Field label="Enseignant">
            <Pick
              rows={d.enseignants}
              format={(x) => full(x)}
              value={ens}
              set={setEns}
              all="Tous les enseignants"
            />
          </Field>
          <Field label="Élève">
            <Search q={q} set={setQ} />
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
            : selectedSeance
              ? 'Registre complet de la séance #' + selectedSeance
              : 'Registre des absences et retards'
        }
        extra={
          <div className="flex flex-wrap items-center gap-2">
            {selectedSeance ? (
              <Action outline onClick={() => setSelectedSeance(0)}>
                Toutes les séances
              </Action>
            ) : null}
            <Tabs
              items={[
                'Tous (' + events.length + ')',
                'Absences (' + abs.length + ')',
                'Retards (' + late.length + ')',
              ]}
              value={tab}
              set={set}
            />
          </div>
        }
      >
        <Table
          i={i}
          rows={list.map((r) => {
            const s = lesson(r) ?? r,
              a = course(s),
              kind =
                r.statut === 'PRESENT'
                  ? 'Présent'
                  : r.statut === 'RETARD'
                    ? 'Retard'
                    : r.statut === 'JUSTIFIE'
                      ? 'Justifié'
                      : 'Absent'
            const justified =
              r.statut === 'PRESENT' ||
              r.statut === 'JUSTIFIE' ||
              !!r.justification?.trim()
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
                  <div className="flex flex-wrap items-center gap-2">
                    <span>
                      {r.justification ||
                        (r.statut === 'PRESENT'
                          ? '—'
                          : justified
                            ? 'Justifié'
                            : 'En attente')}
                    </span>
                    {r.statut !== 'PRESENT' && r.statut !== 'JUSTIFIE' && (
                      <button
                        type="button"
                        disabled={busy}
                        className={primary}
                        onClick={() => {
                          const motif = prompt(
                            'Motif de justification pour ' + full(student(r)) + ' :',
                            r.justification || '',
                          )
                          if (!motif || !motif.trim()) return
                          run(
                            () =>
                              api(
                                'absences/' + r.id + '/justifier',
                                session.token,
                                'PUT',
                                { justification: motif.trim() },
                              ),
                            'Absence justifiée.',
                          )
                        }}
                      >
                        Justifier
                      </button>
                    )}
                  </div>,
                ]
          })}
        />
      </Panel>
      {!personal && (
        <Panel
          title="Séances & état des appels"
          extra={
            <Tabs
              items={[
                'Toutes (' + filteredSeances.length + ')',
                'Sans appel (' +
                  filteredSeances.filter(
                    (s) => !attendance.some((x) => x.seance === s.id),
                  ).length +
                  ')',
                'Effectués (' +
                  filteredSeances.filter((s) =>
                    attendance.some((x) => x.seance === s.id),
                  ).length +
                  ')',
              ]}
              value={seanceTab}
              set={setSeanceTab}
            />
          }
        >
          <Table
            i={i}
            headers={['Date & Horaire', 'Classe & Matière', 'Enseignant / Salle', 'Statut', 'Action']}
            rows={seanceRows.map((s) => {
              const a = course(s)
              const hasCall = attendance.some((x) => x.seance === s.id)
              return [
                date(s.debut) + ' • ' + time(s.debut) + '–' + time(s.fin),
                group(a) + ' — ' + subject(a),
                <span className={muted}>
                  {teacher(a)} • Salle {room(s)}
                </span>,
                <Badge warn={!hasCall}>
                  {hasCall ? 'Appel effectué' : 'Appel non effectué'}
                </Badge>,
                <button
                  type="button"
                  className={primary}
                  onClick={() => setSelectedSeance(s.id)}
                >
                  {hasCall ? 'Consulter le registre' : 'Voir'}
                </button>,
              ]
            })}
          />
        </Panel>
      )}
    </>
  )
}
