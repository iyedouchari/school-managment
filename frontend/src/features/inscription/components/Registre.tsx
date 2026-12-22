import { useState, type FormEvent } from 'react'
import { api } from '../../../api/axiosClient'
import { date, time, number, mean, full } from '../../../utils/school'
import {
  Action,
  Heading,
  Table,
  Panel,
  Field,
  Badge,
  Missing,
  t,
  design,
  useNavigate,
  useParams,
  useSchool,
} from '../../../components/shared'
export function Register({ grades = false }: { grades?: boolean }) {
  const { id, seanceId } = useParams()
  const { get, d, course, group, subject, roster, run, session, busy, room } =
    useSchool()
  const [changes, set] = useState<Record<number, Record<string, string>>>({})
  const nav = useNavigate()
  const event = get(grades ? 'evaluations' : 'seances', Number(id || seanceId))
  if (!event || event.annulee) return <Missing />
  const a = course(event),
    i = grades ? 30 : 28,
    key = grades ? 'evaluation' : 'seance',
    target = grades ? 'notes' : 'absences'
  const rows = roster(a).map((r) => {
    const existing = d[target].find(
      (x) => x[key] === event.id && x.inscription === r.id,
    )
    return {
      r,
      student: get('eleves', r.eleve),
      existing,
      values: {
        statut: 'PRESENT',
        valeur: '',
        commentaire: '',
        justification: '',
        ...existing,
        ...changes[r.id],
      },
    }
  })
  function update(id: number, k: string, value: string) {
    set((prev) => ({ ...prev, [id]: { ...prev[id], [k]: value } }))
  }
  const filled = rows.filter((x) => String(x.values.valeur) !== '')
  function save(e: FormEvent) {
    e.preventDefault()
    const body = (grades ? filled : rows).map(({ r, values: v, existing }) => ({
      id: existing?.id,
      inscription: r.id,
      ...(grades
        ? { valeur: Number(v.valeur), commentaire: v.commentaire || null }
        : { statut: v.statut, justification: v.justification || null }),
    }))
    run(
      async () => {
        await api(
          (grades ? 'evaluations/' : 'seances/') + event!.id + '/' + target,
          session.token,
          'PUT',
          body,
        )
        set({})
      },
      grades ? 'Notes enregistrées.' : 'Appel enregistré.',
    )
  }
  return (
    <form className="flex flex-col gap-gutter-lg" onSubmit={save}>
      <Heading
        i={i}
        sub={
          (grades ? event.titre + ' • ' : '') +
          group(a) +
          ' — ' +
          subject(a) +
          ' • ' +
          (grades
            ? 'Barème sur ' +
              event.bareme +
              ' (Coeff. ' +
              event.coefficient +
              ')'
            : date(event.debut) +
              ' • ' +
              time(event.debut) +
              ' – ' +
              time(event.fin) +
              ' • Salle ' +
              room(event))
        }
      >
        {!grades && (
          <Action
            type="button"
            outline
            onClick={() =>
              rows.forEach((x) => update(x.r.id, 'statut', 'PRESENT'))
            }
          >
            Marquer tous présents
          </Action>
        )}
        <Action icon="save" disabled={busy || !(grades ? filled : rows).length}>
          {grades ? 'Enregistrer les notes' : 'Enregistrer l’appel'}
        </Action>
      </Heading>
      {grades && (
        <section className={design(30).sections[1]}>
          <Panel className="lg:col-span-3">
            <div className="grid sm:grid-cols-3 gap-3">
              <Field label="Classe">
                <input readOnly className={t.field} value={group(a)} />
              </Field>
              <Field label="Matière">
                <input readOnly className={t.field} value={subject(a)} />
              </Field>
              <Field label="Évaluation">
                <select
                  className={t.field}
                  value={event.id}
                  onChange={(e) =>
                    nav('/enseignant/evaluations/' + e.target.value + '/notes')
                  }
                >
                  {d.evaluations
                    .filter((x) => x.affectation === event.affectation)
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.titre}
                      </option>
                    ))}
                </select>
              </Field>
            </div>
          </Panel>
          <Panel title="Moyenne de l’épreuve">
            <b>
              {number(mean(filled.map((x) => Number(x.values.valeur))))} /{' '}
              {event.bareme}
            </b>
            {filled.length} / {rows.length} notes saisies
          </Panel>
        </section>
      )}
      <Panel
        title={grades ? 'Grille de saisie' : ''}
        extra={
          grades
            ? 'Laissez une note vide si elle manque. La valeur 0 compte dans la moyenne.'
            : undefined
        }
      >
        <Table
          i={i}
          pageSize={Math.max(1, rows.length)}
          headers={
            grades
              ? [
                  'Matricule',
                  'Élève',
                  'Note (/' + event.bareme + ')',
                  'Statut',
                  'Observation',
                ]
              : undefined
          }
          rows={rows.map(({ r, student, values: v, existing }) => {
            const k = grades ? 'commentaire' : 'justification'
            return [
              student?.matricule,
              full(student),
              ...(grades
                ? [
                    <input
                      className={t.field + ' min-w-24'}
                      aria-label={'Note ' + full(student)}
                      type="number"
                      min={0}
                      max={event.bareme}
                      step=".0001"
                      required={!!existing}
                      value={v.valeur}
                      onChange={(e) => update(r.id, 'valeur', e.target.value)}
                    />,
                    <Badge warn={v.valeur === ''}>
                      {v.valeur === '' ? 'Manquante' : 'Saisie'}
                    </Badge>,
                  ]
                : [
                    <div className="flex gap-1">
                      {['PRESENT', 'ABSENT', 'RETARD', 'JUSTIFIE'].map((x, j) => (
                        <button
                          type="button"
                          key={x}
                          aria-pressed={v.statut === x}
                          className={
                            'rounded px-3 py-2 ' +
                            (v.statut === x
                              ? [
                                  'bg-light-secondary text-white',
                                  'bg-light-error text-white',
                                  'bg-light-tertiary-container text-light-tertiary',
                                  'bg-light-primary text-white',
                                ][j]
                              : 'border border-light-outline-variant')
                          }
                          onClick={() => update(r.id, 'statut', x)}
                        >
                          {['Présent', 'Absent', 'Retard', 'Justifi\u00e9'][j]}
                        </button>
                      ))}
                    </div>,
                  ]),
              <input
                className={t.field + ' min-w-40'}
                aria-label={'Observation ' + full(student)}
                value={v[k] ?? ''}
                maxLength={grades ? 500 : 1000}
                onChange={(e) => update(r.id, k, e.target.value)}
              />,
            ]
          })}
        />
      </Panel>
    </form>
  )
}
