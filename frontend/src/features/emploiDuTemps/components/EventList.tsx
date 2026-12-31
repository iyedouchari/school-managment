import { useState, type FormEvent } from 'react'
import { api } from '../../../api/axiosClient'
import { date, time, latest, today } from '../../../utils/school'
import {
  Action,
  Heading,
  Table,
  Panel,
  Pick,
  Pair,
  Field,
  Link,
  Badge,
  Icon,
  t,
  muted,
  primary,
  useNavigate,
  useSchool,
} from '../../../components/shared'
export function Events({ grades = false }: { grades?: boolean }) {
  const { d, group, course, lessons, room, subject, attendance, pending, run, session } =
    useSchool()
  const nav = useNavigate()
  const query = new URLSearchParams(location.search)
  const [c, setC] = useState(Number(query.get('classe'))),
    [a, setA] = useState(Number(query.get('cours'))),
    [dayFilter, setDayFilter] = useState('')
  const [newClass, setNewClass] = useState(d.affectations[0]?.classe || 0),
    [newAff, setNewAff] = useState(d.affectations[0]?.id || 0),
    [newSalle, setNewSalle] = useState(0)
  const i = grades ? 16 : 9
  const list = (
    grades ? latest(d.evaluations, 'jour') : latest(lessons, 'debut')
  ).filter(
    (x) =>
      (!c || course(x)?.classe === c) &&
      (!a || x.affectation === a) &&
      (!dayFilter || grades || x.debut.slice(0, 10) === dayFilter),
  )
  function startAppel(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const v = Object.fromEntries(new FormData(e.currentTarget))
    const jour = String(v.jour || today())
    const hDebut = String(v.hDebut || '08:00')
    const hFin = String(v.hFin || '10:00')
    run(async () => {
      const seance = await api('seances/appel', session.token, 'POST', {
        affectation: newAff,
        salle: newSalle || null,
        debut: jour + 'T' + hDebut,
        fin: jour + 'T' + hFin,
        annulee: false,
        type: 'COURS',
      })
      nav('/enseignant/absences/' + seance.id)
    }, 'Séance prête pour l’appel.')
  }
  return (
    <>
      <Heading
        i={i}
        title={grades && query.has('notes') ? 'Saisie des notes' : undefined}
        sub={
          grades
            ? 'Devoirs surveillés, interrogations et devoirs maison'
            : 'Ouvrez une séance existante ou créez une séance ponctuelle pour faire l’appel.'
        }
      >
        {grades && (
          <Action
            icon="add"
            to={'/enseignant/evaluations/nouvelle?classe=' + c + '&cours=' + a}
          >
            Créer une évaluation
          </Action>
        )}
      </Heading>
      {!grades && (
        <Panel title="Nouvel appel (séance ponctuelle)">
          <form className="grid sm:grid-cols-3 lg:grid-cols-6 gap-3 items-end" onSubmit={startAppel}>
            <Field label="Classe">
              <Pick
                all="Choisir..."
                required
                rows={d.classes.filter((cl) => d.affectations.some((af) => af.classe === cl.id))}
                value={newClass}
                set={(v) => {
                  setNewClass(v)
                  const first = d.affectations.find((af) => af.classe === v)
                  setNewAff(first?.id || 0)
                }}
              />
            </Field>
            <Field label="Matière">
              <Pick
                all="Choisir..."
                required
                rows={d.affectations.filter((af) => !newClass || af.classe === newClass)}
                format={(af) => subject(af)}
                value={newAff}
                set={setNewAff}
              />
            </Field>
            <Field label="Date">
              <input name="jour" type="date" required defaultValue={today()} className={t.field} />
            </Field>
            <Field label="Début">
              <input name="hDebut" type="time" required defaultValue="08:00" className={t.field} />
            </Field>
            <Field label="Fin">
              <input name="hFin" type="time" required defaultValue="10:00" className={t.field} />
            </Field>
            <Field label="Salle (facultatif)">
              <Pick
                all="Automatique"
                rows={d.salles}
                format={(s) => s.numero}
                value={newSalle}
                set={setNewSalle}
              />
            </Field>
            <div className="sm:col-span-3 lg:col-span-6 flex justify-end">
              <Action icon="fact_check" disabled={!newAff}>Ouvrir le registre</Action>
            </div>
          </form>
        </Panel>
      )}
      <Panel title={grades ? '' : 'Historique des séances et appels'}>
        <div className="grid sm:grid-cols-3 gap-3">
          <Pick
            all="Toutes les classes"
            rows={d.classes}
            set={(x) => {
              setC(x)
              setA(0)
            }}
            value={c}
          />
          <Pick
            all="Toutes les matières"
            rows={d.affectations.filter((x) => !c || x.classe === c)}
            format={(x) => subject(x) + ' • ' + group(x)}
            value={a}
            set={setA}
          />
          {!grades && (
            <input
              type="date"
              aria-label="Filtrer par date"
              className={t.field}
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value)}
            />
          )}
        </div>
        <Table
          i={i}
          rows={list.map((r) => {
            if (grades)
              return [
                date(r.jour),
                <div>
                  {r.titre}
                  <p className={muted}>{subject(course(r))}</p>
                </div>,
                group(course(r)),
                r.type,
                '/' + r.bareme + ' • Coeff. ' + r.coefficient,
                <Badge warn={!!pending(r)}>
                  {pending(r) ? pending(r) + ' à saisir' : 'Complète'}
                </Badge>,
                <div className="flex gap-3 items-center justify-end">
                  <Link className={primary} to={r.id + '/notes'}>
                    Saisir les notes
                  </Link>
                  <Link
                    className={primary}
                    aria-label="Modifier"
                    to={r.id + '/modifier'}
                  >
                    <Icon name="edit" />
                  </Link>
                </div>,
              ]
            const done = attendance.some((x) => x.seance === r.id)
            return [
              date(r.debut) + ' • ' + time(r.debut) + '–' + time(r.fin),
              group(course(r)) + ' — ' + subject(course(r)),
              room(r),
              <Badge warn={!done}>{done ? 'Appel effectué' : 'Appel non effectué'}</Badge>,
              <Link className={primary} to={String(r.id)}>
                {done ? 'Consulter / modifier' : 'Faire l’appel'}
              </Link>,
            ]
          })}
        />
      </Panel>
    </>
  )
}
