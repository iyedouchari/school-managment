import { useState, type FormEvent } from 'react'
import { api } from '../../../api/axiosClient'
import { type Row, date, today, match, full } from '../../../utils/school'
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
const STATUS_LABELS: Record<string, string> = {
  TERMINE: 'Terminé',
  RENDU: 'Rendu',
  RENDU_EN_RETARD: 'Rendu en retard',
  CORRIGE: 'Corrigé',
}
const ALLOWED_EXT = ['.pdf', '.docx', '.jpg', '.jpeg', '.png']
function readFileBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '')
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
export function Materials({
  homework = false,
  personal = false,
}: {
  homework?: boolean
  personal?: boolean
}) {
  const { d, session, run, course, teacher, subject, group, roster, get, busy } =
    useSchool()
  const i = personal ? (homework ? 20 : 29) : homework ? 10 : 11,
    s = design(i)
  const taughtSubjects = d.matieres.filter((mat) =>
    d.affectations.some((af) => af.matiere === mat.id),
  )
  const [editing, edit] = useState<Row>(),
    [selected, selectDevoir] = useState<number>(0),
    [subjectId, setSubjectId] = useState<number>(taughtSubjects[0]?.id || 0),
    [selectedCourses, setSelectedCourses] = useState<number[]>(() => {
      const first = taughtSubjects[0]?.id || 0
      const matchAff = d.affectations.find((af) => af.matiere === first)
      return matchAff ? [matchAff.id] : []
    }),
    [cFilter, setCFilter] = useState(0),
    [q, search] = useState(''),
    [m, setM] = useState(
      Number(new URLSearchParams(location.search).get('matiere')),
    ),
    [tab, setTab] = useState(0)
  const availableCourses = d.affectations.filter((af) => af.matiere === subjectId)
  const allSelected =
    availableCourses.length > 0 &&
    availableCourses.every((af) => selectedCourses.includes(af.id))
  const rendus = (d.rendus || []) as Row[]
  const mySub = (ressourceId: number) =>
    rendus.find((x) => x.ressource === ressourceId)
  const all = d.ressources
    .filter((r) => (r.type === 'DEVOIR') === homework)
    .reverse()
  const tasks = all.filter((r) => !mySub(r.id)),
    next = tasks
      .filter((x) => x.echeance && x.echeance >= today())
      .sort((a, b) => a.echeance.localeCompare(b.echeance))[0]
  const rows = all.filter(
    (r) =>
      (!m || course(r)?.matiere === m) &&
      (!cFilter || course(r)?.classe === cFilter) &&
      match(q, r.titre, r.consignes, subject(course(r))) &&
      (!tab ||
        (homework
          ? Boolean(mySub(r.id)) === (tab === 2)
          : !!(r.document || r.fichierUrl) === (tab === 1))),
  )
  const download = (r: Row) => (
    <button
      type="button"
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
      if (editing) {
        await api('ressources/' + editing.id, session.token, 'PUT', {
          titre: v.get('titre'),
          type: homework ? 'DEVOIR' : v.get('type'),
          modeDevoir: homework ? (v.get('modeDevoir') || 'EXERCICE') : null,
          fichierUrl: v.get('fichierUrl') || null,
          affectation: editing.affectation,
          consignes: v.get('consignes') || null,
          echeance: v.get('date') || null,
          fichier,
        })
      } else {
        if (!selectedCourses.length) {
          throw Error('Sélectionnez au moins une classe destinataire.')
        }
        await api('ressources/lot', session.token, 'POST', {
          affectations: selectedCourses,
          titre: v.get('titre'),
          type: homework ? 'DEVOIR' : v.get('type'),
          modeDevoir: homework ? (v.get('modeDevoir') || 'EXERCICE') : null,
          fichierUrl: v.get('fichierUrl') || null,
          consignes: v.get('consignes') || null,
          echeance: v.get('date') || null,
          fichier,
        })
      }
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
            {!homework ? (
              <Field label="Type">
                <select name="type" className={t.field} defaultValue={editing?.type || 'SUPPORT'}>
                  {['SUPPORT', 'COURS', 'EXERCICE', 'CORRECTION', 'DOCUMENT', 'AUTRE'].map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </Field>
            ) : (
              <Field label="Mode du devoir">
                <select
                  name="modeDevoir"
                  className={t.field}
                  defaultValue={editing?.modeDevoir || 'EXERCICE'}
                >
                  <option value="EXERCICE">Exercice à faire</option>
                  <option value="RENDRE">Travail à rendre</option>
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
            {editing ? (
              <Field label="Classe cible • Matière">
                <input
                  readOnly
                  className={t.field}
                  value={group(course(editing)) + ' • ' + subject(course(editing))}
                />
              </Field>
            ) : (
              <>
                <Field label="Matière">
                  <select
                    name="matiere"
                    className={t.field}
                    value={subjectId}
                    required
                    onChange={(ev) => {
                      const nextMat = Number(ev.target.value)
                      setSubjectId(nextMat)
                      const nextCourses = d.affectations.filter((af) => af.matiere === nextMat)
                      setSelectedCourses(nextCourses.length === 1 ? [nextCourses[0].id] : [])
                    }}
                  >
                    <option value="">Sélectionner…</option>
                    {taughtSubjects.map((mat) => (
                      <option key={mat.id} value={mat.id}>
                        {mat.nom}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Classes destinataires">
                  <div className="grid gap-2 rounded border border-light-outline-variant p-3">
                    {availableCourses.length > 1 && (
                      <label className="flex items-center gap-2 font-medium border-b border-light-outline-variant pb-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={(ev) =>
                            setSelectedCourses(
                              ev.target.checked
                                ? availableCourses.map((af) => af.id)
                                : [],
                            )
                          }
                        />
                        Sélectionner toutes les classes
                      </label>
                    )}
                    {availableCourses.map((af) => (
                      <label key={af.id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedCourses.includes(af.id)}
                          onChange={(ev) =>
                            setSelectedCourses((prev) =>
                              ev.target.checked
                                ? [...prev, af.id]
                                : prev.filter((id) => id !== af.id),
                            )
                          }
                        />
                        {group(af)}
                      </label>
                    ))}
                    {!availableCourses.length && (
                      <span className={muted}>Aucune classe affectée pour cette matière.</span>
                    )}
                  </div>
                </Field>
              </>
            )}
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className={t.h2}>
                {homework ? 'Devoirs publiés' : 'Ressources publiées'} (
                {rows.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                <Pick
                  rows={d.classes}
                  value={cFilter}
                  set={setCFilter}
                  all="Toutes les classes"
                />
                {choose}
                <Search q={q} set={search} placeholder="Filtrer..." />
              </div>
            </div>
            {rows.map((r) => {
              const clsRoster = homework ? roster(course(r)) : []
              const subs = homework
                ? rendus.filter((x) => x.ressource === r.id)
                : []
              const isOpen = selected === r.id
              return (
                <div
                  className="flex flex-col gap-3 border-b border-light-outline-variant pb-4"
                  key={r.id}
                >
                  <div className="flex gap-3 flex-wrap justify-between">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <b>{r.titre}</b>
                        <Badge>{group(course(r))}</Badge>
                        {homework && (
                          <Badge>
                            {r.modeDevoir === 'RENDRE'
                              ? 'Travail à rendre'
                              : 'Exercice à faire'}
                          </Badge>
                        )}
                        {homework && (
                          <span className={muted}>
                            {subs.length}/{clsRoster.length}{' '}
                            {r.modeDevoir === 'RENDRE' ? 'rendu(s)' : 'terminé(s)'}
                          </span>
                        )}
                      </div>
                      <p className={muted}>
                        {group(course(r))} • {subject(course(r))}{' '}
                        {r.echeance && '• Pour le ' + date(r.echeance)}
                      </p>
                      <p>{r.consignes}</p>
                    </div>
                    <div className="flex gap-3 items-start flex-wrap">
                      {r.fichierUrl && (
                        <a
                          className={primary}
                          href={r.fichierUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Ouvrir le lien
                        </a>
                      )}
                      {r.document && download(r)}
                      {homework && (
                        <button
                          type="button"
                          className={primary}
                          onClick={() => selectDevoir(isOpen ? 0 : r.id)}
                        >
                          {isOpen ? 'Masquer les rendus' : 'Suivi des rendus'}
                        </button>
                      )}
                      <button type="button" className={primary} onClick={() => edit(r)}>
                        Modifier
                      </button>
                      <button
                        type="button"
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
                  {homework && isOpen && (
                    <div className="rounded border border-light-outline-variant p-3 grid gap-3 bg-light-surface-container-low dark:bg-dark-surface-container-low">
                      {clsRoster.map((insc) => {
                        const eleve = get('eleves', insc.eleve)
                        const sub = subs.find((x) => x.inscription === insc.id)
                        const late =
                          !sub &&
                          r.echeance &&
                          today() > r.echeance
                        const statusLabel = sub
                          ? STATUS_LABELS[sub.statut] || sub.statut
                          : late
                            ? 'En retard (non rendu)'
                            : 'Non rendu'
                        return (
                          <div
                            key={insc.id}
                            className="flex flex-col gap-2 border-b last:border-b-0 border-light-outline-variant pb-2 last:pb-0"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span>
                                <b>{full(eleve)}</b>{' '}
                                <span className={muted}>({eleve?.matricule})</span>
                              </span>
                              <div className="flex items-center gap-2 flex-wrap">
                                <Badge
                                  warn={
                                    !sub ||
                                    sub.statut === 'RENDU_EN_RETARD' ||
                                    Boolean(late)
                                  }
                                >
                                  {statusLabel}
                                </Badge>
                                {sub?.dateRemise && (
                                  <span className={muted}>
                                    Remis le {date(sub.dateRemise)}
                                  </span>
                                )}
                                {sub?.document && (
                                  <button
                                    type="button"
                                    className={primary}
                                    onClick={() =>
                                      run(() =>
                                        api(
                                          'rendus/' + sub.id + '/fichier',
                                          session.token,
                                        ),
                                      )
                                    }
                                  >
                                    Télécharger ({sub.fichierNom || 'fichier'})
                                  </button>
                                )}
                              </div>
                            </div>
                            {sub && r.modeDevoir === 'RENDRE' && (
                              <form
                                className="flex flex-wrap gap-2 items-center"
                                onSubmit={(ev) => {
                                  ev.preventDefault()
                                  const txt = String(
                                    new FormData(ev.currentTarget).get('commentaire') || '',
                                  ).trim()
                                  if (!txt) return
                                  run(
                                    () =>
                                      api(
                                        'rendus/' + sub.id + '/commentaire',
                                        session.token,
                                        'PUT',
                                        { commentaire: txt },
                                      ),
                                    'Commentaire de correction enregistré.',
                                  )
                                }}
                              >
                                <input
                                  className={t.field + ' flex-1 min-w-[200px]'}
                                  name="commentaire"
                                  maxLength={1000}
                                  placeholder="Commentaire de correction..."
                                  defaultValue={sub.commentaire || ''}
                                  required
                                />
                                <Action disabled={busy}>Enregistrer</Action>
                              </form>
                            )}
                          </div>
                        )
                      })}
                      {!clsRoster.length && <Empty />}
                    </div>
                  )}
                </div>
              )
            })}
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
            ? 'Cahier de textes • Suivez vos exercices et transmettez vos travaux à rendre.'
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
                  'Terminés / Rendus (' + (all.length - tasks.length) + ')',
                ]
              : ['Tous formats', 'PDF ou lien', 'Texte']
          }
        />
        {choose}
      </section>
      <section className={s.sections.at(-1)}>
        {rows.map((r) => {
          const sub = homework ? mySub(r.id) : undefined
          const isUpload = r.modeDevoir === 'RENDRE'
          const statusLabel = sub
            ? STATUS_LABELS[sub.statut] || sub.statut
            : r.echeance
              ? 'Pour le ' + date(r.echeance)
              : 'À faire'
          return (
            <article
              key={r.id}
              className={s.articles[homework ? 3 : 0] || t.panel}
            >
              <div className="flex-1">
                <div className="flex justify-between gap-2 flex-wrap">
                  <div className="flex gap-2 items-center">
                    <Badge>{subject(course(r))}</Badge>
                    {homework && (
                      <Badge warn={!sub || sub.statut === 'RENDU_EN_RETARD'}>
                        {sub ? statusLabel : 'À faire'}
                      </Badge>
                    )}
                  </div>
                  <span className={muted}>
                    {homework
                      ? (isUpload ? 'Travail à rendre' : 'Exercice à faire') +
                        (r.echeance ? ' • ' + date(r.echeance) : '')
                      : r.document
                        ? 'PDF'
                        : r.fichierUrl ? 'Lien' : 'Texte'}
                  </span>
                </div>
                <h3 className={t.h2 + ' my-2'}>{r.titre}</h3>
                <p className="whitespace-pre-line">{r.consignes}</p>
                {homework && sub && isUpload && (
                  <div className="mt-3 pt-2 border-t border-light-outline-variant text-body-sm grid gap-1">
                    <div>
                      <b>Fichier envoyé :</b> {sub.fichierNom}{' '}
                      <span className={muted}>
                        (remis le {date(sub.dateRemise)})
                      </span>
                    </div>
                    {sub.commentaire && (
                      <div>
                        <b>Commentaire de l’enseignant :</b> {sub.commentaire}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="flex gap-3 items-center flex-wrap justify-between">
                <span className={muted}>{teacher(course(r))}</span>
                {r.fichierUrl && (
                  <a className={primary} href={r.fichierUrl} target="_blank" rel="noopener noreferrer">Ouvrir le lien</a>
                )}
                {r.document && download(r)}
                {homework && sub?.document && (
                  <button
                    type="button"
                    className={primary}
                    onClick={() =>
                      run(() => api('rendus/' + sub.id + '/fichier', session.token))
                    }
                  >
                    Télécharger mon rendu
                  </button>
                )}
                {homework && !isUpload && (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={busy}
                      checked={Boolean(sub)}
                      onChange={() =>
                        run(
                          () =>
                            api(
                              'rendus/devoir/' + r.id + '/termine',
                              session.token,
                              'POST',
                            ),
                          sub
                            ? 'Exercice marqué à faire.'
                            : 'Exercice marqué terminé.',
                        )
                      }
                    />
                    Terminé
                  </label>
                )}
                {homework && isUpload && !sub && (
                  <form
                    className="flex flex-wrap items-center gap-2"
                    onSubmit={(ev) => {
                      ev.preventDefault()
                      const form = ev.currentTarget
                      const file = (new FormData(form).get('rendu') as File) || null
                      run(async () => {
                        if (!file || !file.size) throw Error('Veuillez déposer un fichier.')
                        if (file.size > 5000000) throw Error('Le fichier dépasse 5 Mo.')
                        const lower = file.name.toLowerCase()
                        if (!ALLOWED_EXT.some((ext) => lower.endsWith(ext))) {
                          throw Error('Formats acceptés : PDF, DOCX, JPG, PNG.')
                        }
                        const fichier = await readFileBase64(file)
                        await api(
                          'rendus/devoir/' + r.id + '/fichier',
                          session.token,
                          'POST',
                          { fichierNom: file.name, fichier },
                        )
                        form.reset()
                      }, 'Devoir envoyé avec succès.')
                    }}
                  >
                    <label className="text-body-sm">
                      <span className="sr-only">Déposer un fichier</span>
                      <input
                        name="rendu"
                        type="file"
                        required
                        aria-label="Déposer un fichier"
                        accept=".pdf,.docx,.jpg,.jpeg,.png,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
                        className="text-body-sm max-w-[220px]"
                      />
                    </label>
                    <Action disabled={busy}>Envoyer le devoir</Action>
                  </form>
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
