import { useState, type FormEvent } from 'react'
import { api } from '../../../api/axiosClient'
import { type Row, date, today, match, number } from '../../../utils/school'
import {
  Action,
  Heading,
  Stats,
  Search,
  Pick,
  Field,
  Badge,
  Icon,
  Empty,
  t,
  design,
  muted,
  primary,
  useSchool,
  Tabs,
} from '../../../components/shared'
export function Materials({
  homework = false,
  personal = false,
}: {
  homework?: boolean
  personal?: boolean
}) {
  const { d, session, run, course, teacher, subject, group, busy } = useSchool()
  const i = personal ? (homework ? 20 : 29) : homework ? 10 : 11,
    s = design(i)
  const [editing, edit] = useState<Row>(),
    [q, search] = useState(''),
    [m, setM] = useState(
      Number(new URLSearchParams(location.search).get('matiere')),
    ),
    [tab, setTab] = useState(0)
  const key = 'devoirs-' + session.user.id
  const [done, setDone] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem(key) || '[]'),
  )
  const all = d.ressources
    .filter((r) => (r.type === 'DEVOIR') === homework)
    .reverse()
  const tasks = all.filter((r) => !done.includes(r.id)),
    next = tasks
      .filter((x) => x.echeance && x.echeance >= today())
      .sort((a, b) => a.echeance.localeCompare(b.echeance))[0]
  const rows = all.filter(
    (r) =>
      (!m || course(r)?.matiere === m) &&
      match(q, r.titre, r.consignes, subject(course(r))) &&
      (!tab ||
        (homework
          ? done.includes(r.id) === (tab === 2)
          : !!(r.document || r.fichierUrl) === (tab === 1))),
  )
  const download = (r: Row) => (
    <button
      className={primary}
      onClick={() =>
        run(() => api('ressources/' + r.id + '/fichier', session.token))
      }
    >
      Télécharger
    </button>
  )
  const choose = (
    <Pick
      rows={d.matieres.filter((x) =>
        d.affectations.some((a) => a.matiere === x.id),
      )}
      value={m}
      set={setM}
      all="Toutes les matières"
    />
  )
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget,
      v = new FormData(form)
    run(async () => {
      const file = v.get('fichier') as File
      let fichier
      if (file.size) {
        if (file.size > 5000000) throw Error('Le fichier dépasse 5 Mo.')
        fichier = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result).split(',')[1])
          reader.onerror = reject
          reader.readAsDataURL(file)
        })
      }
      await api(
        'ressources' + (editing ? '/' + editing.id : ''),
        session.token,
        editing ? 'PUT' : 'POST',
        {
          titre: v.get('titre'),
          type: homework ? 'DEVOIR' : v.get('type'),
          fichierUrl: v.get('fichierUrl') || null,
          affectation: editing?.affectation || Number(v.get('cours')),
          consignes: v.get('consignes') || null,
          echeance: v.get('date') || null,
          fichier,
        },
      )
      form.reset()
      edit(undefined)
    }, 'Publication enregistrée.')
  }
  if (!personal)
    return (
      <>
        <Heading
          i={i}
          sub={
            homework
              ? 'Publiez des consignes et suivez les échéances pour vos classes'
              : 'Déposez des supports de cours, fiches de révision et corrigés pour vos classes'
          }
        />
        <section className={s.sections[1]}>
          <form
            key={editing?.id || 0}
            onSubmit={save}
            className={s.inner[1][0]}
          >
            <h2 className={t.h2}>
              {editing
                ? 'Modifier'
                : homework
                  ? 'Publier un devoir'
                  : 'Déposer un document'}
            </h2>
            {!homework && (
              <Field label="Type">
                <select name="type" className={t.field} defaultValue={editing?.type || 'SUPPORT'}>
                  {['SUPPORT', 'COURS', 'EXERCICE', 'CORRECTION', 'DOCUMENT', 'AUTRE'].map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </Field>
            )}
            <Field label="Lien HTTPS (facultatif)">
              <input name="fichierUrl" type="url" maxLength={1000} pattern="https://.*"
                className={t.field} defaultValue={editing?.fichierUrl || ''} />
            </Field>
            <Field label="Titre">
              <input
                name="titre"
                className={t.field}
                maxLength={200}
                required
                defaultValue={editing?.titre}
              />
            </Field>
            <Field label="Classe cible • Matière">
              <select
                name="cours"
                disabled={!!editing}
                className={t.field}
                defaultValue={editing?.affectation || ''}
                required
              >
                <option value="">Sélectionner…</option>
                {d.affectations.map((a) => (
                  <option key={a.id} value={a.id}>
                    {group(a)} • {subject(a)}
                  </option>
                ))}
              </select>
            </Field>
            {homework && (
              <Field label="Pour le">
                <input
                  name="date"
                  className={t.field}
                  type="date"
                  defaultValue={editing?.echeance}
                />
              </Field>
            )}
            <Field label={homework ? 'Consignes' : 'Description'}>
              <textarea
                className={t.field}
                required={homework}
                rows={4}
                name="consignes" maxLength={1000}
                defaultValue={editing?.consignes}
              />
            </Field>
            <label className="rounded border border-dashed border-light-outline-variant p-4 text-center grid gap-2 justify-items-center">
              <Icon name="upload_file" />
              Fichier PDF • 5 Mo maximum
              <input
                name="fichier"
                type="file"
                accept="application/pdf"
                className="w-full text-body-sm"
              />
            </label>
            <Action
              icon={homework ? 'assignment_add' : 'publish'}
              disabled={busy}
            >
              {editing
                ? 'Enregistrer'
                : homework
                  ? 'Publier le devoir'
                  : 'Publier la ressource'}
            </Action>
            {editing && (
              <button type="button" onClick={() => edit(undefined)}>
                Annuler
              </button>
            )}
          </form>
          <article className={s.inner[1][1]}>
            <h2 className={t.h2}>
              {homework ? 'Devoirs publiés' : 'Ressources publiées'} (
              {rows.length})
            </h2>
            {rows.map((r) => (
              <div
                className="flex gap-3 flex-wrap justify-between border-b border-light-outline-variant pb-4"
                key={r.id}
              >
                <div>
                  <b>{r.titre}</b>
                  <p className={muted}>
                    {group(course(r))} • {subject(course(r))}{' '}
                    {r.echeance && date(r.echeance)}
                  </p>
                  <p>{r.consignes}</p>
                </div>
                <div className="flex gap-3">
                  {r.fichierUrl && (
                  <a className={primary} href={r.fichierUrl} target="_blank" rel="noopener noreferrer">Ouvrir le lien</a>
                )}
                {r.document && download(r)}
                  <button className={primary} onClick={() => edit(r)}>
                    Modifier
                  </button>
                  <button
                    className="text-light-error dark:text-dark-error"
                    onClick={() =>
                      confirm('Retirer cette publication ?') &&
                      run(async () => {
                        await api('ressources/' + r.id, session.token, 'DELETE')
                        edit(undefined)
                      })
                    }
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
            {!rows.length && <Empty />}
          </article>
        </section>
      </>
    )
  return (
    <>
      <Heading
        i={i}
        sub={
          homework
            ? 'Cahier de textes • Les tâches cochées sont mémorisées sur cet appareil.'
            : 'Supports de cours, fiches de révision et corrigés partagés par vos enseignants'
        }
      />
      {homework && (
        <Stats
          i={20}
          items={[
            [tasks.length],
            [all.length - tasks.length],
            [date(next?.echeance), next && subject(course(next))],
          ]}
        />
      )}
      <section className={s.sections.at(-2)}>
        {!homework && (
          <Search q={q} set={search} placeholder="Rechercher une ressource" />
        )}
        <Tabs
          value={tab}
          set={setTab}
          items={
            homework
              ? [
                  'Tous (' + all.length + ')',
                  'À faire (' + tasks.length + ')',
                  'Terminés (' + (all.length - tasks.length) + ')',
                ]
              : ['Tous formats', 'PDF ou lien', 'Texte']
          }
        />
        {choose}
      </section>
      <section className={s.sections.at(-1)}>
        {rows.map((r) => {
          const checked = done.includes(r.id)
          return (
            <article
              key={r.id}
              className={s.articles[homework ? 3 : 0] || t.panel}
            >
              <div className="flex-1">
                <div className="flex justify-between gap-2">
                  <Badge>{subject(course(r))}</Badge>
                  <span className={muted}>
                    {homework
                      ? checked
                        ? 'Terminé'
                        : r.echeance
                          ? 'Pour le ' + date(r.echeance)
                          : 'À faire'
                      : r.document
                        ? 'PDF'
                        : r.fichierUrl ? 'Lien' : 'Texte'}
                  </span>
                </div>
                <h3 className={t.h2 + ' my-2'}>{r.titre}</h3>
                <p className="whitespace-pre-line">{r.consignes}</p>
              </div>
              <div className="flex gap-3 items-center flex-wrap justify-between">
                <span className={muted}>{teacher(course(r))}</span>
                {r.fichierUrl && (
                  <a className={primary} href={r.fichierUrl} target="_blank" rel="noopener noreferrer">Ouvrir le lien</a>
                )}
                {r.document && download(r)}
                {homework && (
                  <label>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const ids = checked
                          ? done.filter((x) => x !== r.id)
                          : [...done, r.id]
                        setDone(ids)
                        localStorage.setItem(key, JSON.stringify(ids))
                      }}
                    />{' '}
                    Terminé
                  </label>
                )}
              </div>
            </article>
          )
        })}
      </section>
      {!rows.length && <Empty />}
    </>
  )
}
