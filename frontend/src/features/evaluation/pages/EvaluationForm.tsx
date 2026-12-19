import { useState, type FormEvent } from 'react'
import { api } from '../../../api/axiosClient'
import { date, number, today } from '../../../utils/school'
import {
  Action,
  Heading,
  Pick,
  Pair,
  Field,
  Link,
  Missing,
  t,
  design,
  useNavigate,
  useParams,
  useSchool,
} from '../../../components/shared'
export function Evaluation() {
  const { d, get, subject, run, busy, session } = useSchool()
  const { id } = useParams(),
    nav = useNavigate(),
    e = get('evaluations', Number(id)),
    query = new URLSearchParams(location.search)
  const [a, setA] = useState(e?.affectation || Number(query.get('cours')))
  const [c, setC] = useState(
    get('affectations', a)?.classe || Number(query.get('classe')),
  )
  const [p, setP] = useState(e?.periode || 0)
  if (id && !e) return <Missing />
  const i = e ? 24 : 5,
    back = '/enseignant/evaluations'
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const v = Object.fromEntries(new FormData(event.currentTarget))
    run(async () => {
      await api(
        'evaluations' + (id ? '/' + id : ''),
        session.token,
        id ? 'PUT' : 'POST',
        {
          ...v,
          affectation: a,
          periode: p,
          coefficient: Number(v.coefficient),
          bareme: Number(v.bareme),
        },
      )
      nav(back)
    }, 'Évaluation enregistrée.')
  }
  return (
    <>
      <Heading
        i={i}
        sub={
          e?.titre ||
          'Planifiez un devoir surveillé, une interrogation ou un devoir maison.'
        }
      />
      <form className={design(i).sections[1]} onSubmit={save}>
        <Pair>
          <Field label="Classe">
            <Pick
              rows={d.classes}
              all="Choisir une classe"
              required
              disabled={!!e}
              value={c}
              set={(v) => {
                setC(v)
                setA(0)
                setP(0)
              }}
            />
          </Field>
          <Field label="Matière">
            <Pick
              rows={d.affectations.filter((x) => x.classe === c)}
              all="Choisir une matière"
              format={subject}
              required
              disabled={!!e}
              value={a}
              set={setA}
            />
          </Field>
        </Pair>
        <Field label="Titre de l’évaluation">
          <input
            className={t.field}
            required
            name="titre"
            maxLength={240}
            defaultValue={e?.titre}
          />
        </Field>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Type">
            <select name="type" className={t.field} defaultValue={e?.type}>
              {[
                ...new Set([
                  'Devoir surveillé',
                  'Interrogation',
                  'Devoir maison',
                  'Examen',
                  'Projet',
                  'Oral',
                  e?.type,
                ]),
              ]
                .filter(Boolean)
                .map((x) => (
                  <option key={x}>{x}</option>
                ))}
            </select>
          </Field>
          <Field label="Date">
            <input
              className={t.field}
              type="date"
              required
              name="jour"
              defaultValue={e?.jour || today()}
              min={get('periodes', p)?.debut}
              max={get('periodes', p)?.fin}
            />
          </Field>
          <Field label="Période académique">
            <Pick
              all="Choisir la période"
              rows={d.periodes.filter(
                (x) => x.annee === get('classes', c)?.annee,
              )}
              value={p}
              required
              disabled={!!e}
              set={setP}
            />
          </Field>
        </div>
        <Pair>
          {['bareme', 'coefficient'].map((k, j) => (
            <Field key={k} label={j ? 'Coefficient' : 'Barème maximal'}>
              <input
                className={t.field}
                name={k}
                required
                type="number"
                min=".0001"
                step=".0001"
                defaultValue={e?.[k] ?? (j ? 1 : 20)}
              />
            </Field>
          ))}
        </Pair>
        <div className="flex flex-wrap justify-end gap-4 items-center">
          {e && (
            <button
              type="button"
              className="mr-auto text-light-error dark:text-dark-error"
              disabled={busy || d.notes.some((n) => n.evaluation === e.id)}
              onClick={() =>
                confirm('Supprimer cette évaluation sans note ?') &&
                run(async () => {
                  await api('evaluations/' + id, session.token, 'DELETE')
                  nav(back)
                })
              }
            >
              Supprimer l’évaluation
            </button>
          )}
          <Link to={back}>Annuler</Link>
          <Action icon="save" disabled={busy}>
            {e ? 'Mettre à jour' : 'Enregistrer l’évaluation'}
          </Action>
        </div>
      </form>
    </>
  )
}
