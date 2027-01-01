import { useState, type FormEvent } from 'react'
import { api, type RecordData } from '../../../api/axiosClient'
import { Action, Field, t, useSchool } from '../../../components/shared'

type Course = { classe: string; matiere: string; coefficient: string }
const emptyCourse = (): Course => ({ classe: '', matiere: '', coefficient: '1' })
type Result = { email: string; matricule?: string }

export function CreateAccount({ close }: { close: () => void }) {
  const { session, d, refresh } = useSchool()
  const [step, go] = useState(1)
  const [data, set] = useState<Record<string, string>>({ role: 'ELEVE' })
  const [courses, assign] = useState<Course[]>([emptyCourse()])
  const [result, created] = useState<Result | null>(null)
  const [busy, wait] = useState(false)
  const [error, warn] = useState('')
  const student = data.role === 'ELEVE'
  const admin = data.role === 'ADMIN'
  const today = new Date().toLocaleDateString('sv-SE')
  const years = d['annees-scolaires'].filter(y => !y.cloture && String(y.fin) >= today)
  const classes = d.classes.filter(c => years.some(y => y.id === c.annee))
  const name = (type: string, id: RecordData['id']) => d[type].find(r => r.id === id)?.nom
  function title(c: RecordData) {
    const year = years.find(y => y.id === c.annee)
    return [c.nom, name('niveaux', c.niveau), name('filieres', c.filiere), year?.libelle].filter(Boolean).join(' · ')
  }
  function update(key: string, value: string) {
    if (key === 'role') {
      set({ prenom: data.prenom, nom: data.nom, email: data.email, role: value })
      assign([emptyCourse()])
    } else set({ ...data, [key]: value, ...(key === 'annee' ? { classe: '' } : {}) })
    warn('')
  }
  function input(key: string, label: string, maxLength: number, type = 'text') {
    return <Field label={label}>
      <input name={key} type={type} className={t.field} maxLength={maxLength}
        value={data[key] || ''} onChange={e => update(key, e.target.value)}
        required={key !== 'matricule'} placeholder={key === 'matricule' ? 'Généré automatiquement si vide' : ''}
        max={type === 'date' ? today : undefined} />
    </Field>
  }
  function courseLabel(c: Course) {
    const group = classes.find(g => String(g.id) === c.classe)
    return (group && title(group)) + ' · ' + name('matieres', Number(c.matiere)) + ' · coefficient ' + c.coefficient
  }
  function setCourse(index: number, key: keyof Course, value: string) {
    assign(courses.map((c, i) => i === index ? { ...c, [key]: value } : c))
    warn('')
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || result) return
    warn('')
    if (step === 1) {
      if (!data.nom?.trim() || !data.prenom?.trim()) return warn('Nom et prénom requis.')
      go(admin ? 3 : 2)
      return
    }
    if (step === 2) {
      if (data.telephone.replace(/[^0-9]/g,'').length < 8)
        return warn('Le numéro de téléphone doit contenir au moins huit chiffres.')
      if (student && data.dateNaissance >= today)
        return warn('La date de naissance doit être antérieure à aujourd’hui.')
      if (!student && new Set(courses.map(c => c.classe + ':' + c.matiere)).size !== courses.length)
        return warn('Cette classe et cette matière figurent déjà dans les affectations.')
      go(3)
      return
    }
    const form = event.currentTarget
    const credentials = new FormData(form)
    const password = String(credentials.get('password') || '')
    if (password !== credentials.get('confirmation')) return warn('Les mots de passe ne correspondent pas.')
    if (!password.trim() || new TextEncoder().encode(password).length > 72)
      return warn('Choisissez un mot de passe de 10 caractères minimum et de 72 octets maximum.')
    wait(true)
    try {
      const body = {
        ...data,
        password,
        matricule: data.matricule?.trim() || null,
        annee: student ? Number(data.annee) : undefined,
        classe: student ? Number(data.classe) : undefined,
        affectations: data.role === 'ENSEIGNANT' ? courses.map(c => ({
          classe: Number(c.classe), matiere: Number(c.matiere), coefficient: Number(c.coefficient),
        })) : undefined,
      }
      const account: Result = await api('utilisateurs/creation', session.token, 'POST', body)
      form.reset()
      created(account)
      try {
        await refresh()
      } catch {
        warn('Compte créé. Rechargez la liste après avoir transmis les identifiants.')
      }
    } catch (e) {
      warn((e as Error).message)
    } finally {
      wait(false)
    }
  }
  const group = classes.find(c => String(c.id) === data.classe)
  return <div className="veil">
    <form className="panel editor" style={{ maxHeight: '90vh', overflowY: 'auto' }} onSubmit={submit} role="dialog" aria-label="Ajouter un utilisateur">
      <div className="flex items-center justify-between">
        <h2>{result ? 'Compte créé et actif' : 'Ajouter un utilisateur'}</h2>
        <button type="button" disabled={busy} onClick={close} aria-label="Fermer">✕</button>
      </div>
      {result ? <>
        <p>Remettez au titulaire le mot de passe que vous avez choisi. Il devra le changer à sa première connexion.</p>
        <p>{result.email}</p>
        {result.matricule && <p>Matricule : {result.matricule}</p>}
        <Action onClick={close}>Terminer</Action>
      </> : <>
        <p>Étape {admin && step === 3 ? 2 : step} sur {admin ? 2 : 3} · {step === 1 ? 'Compte' : step === 3 ? 'Confirmation' : student ? 'Dossier élève' : 'Dossier enseignant'}</p>
        {step === 1 && <>
          {input('nom', 'Nom', 100)}
          {input('prenom', 'Prénom', 100)}
          {input('email', 'Adresse e-mail', 254, 'email')}
          <Field label="Rôle"><select name="role" className={t.field} value={data.role} onChange={e => update('role', e.target.value)}>
            <option value="ELEVE">Élève</option><option value="ENSEIGNANT">Enseignant</option><option value="ADMIN">Administrateur</option>
          </select></Field>
          <p>Vous choisirez le mot de passe temporaire à la confirmation.</p>
        </>}
        {step === 2 && <>
          {input('matricule', 'Matricule (facultatif)', 30)}
          {input('telephone', 'Téléphone', 30, 'tel')}
          {student ? <>
            {input('dateNaissance', 'Date de naissance', 10, 'date')}
            {input('adresse', 'Adresse', 500)}
            <Field label="Année scolaire"><select className={t.field} required name="annee" value={data.annee || ''} onChange={e => update('annee', e.target.value)}>
              <option value="">Choisir une année</option>
              {years.map(y => <option key={String(y.id)} value={String(y.id)}>{y.libelle}</option>)}
            </select></Field>
            <Field label="Classe · Niveau · Filière"><select className={t.field} name="classe" required value={data.classe || ''} onChange={e => update('classe', e.target.value)}>
              <option value="">Choisir une classe</option>
              {classes.filter(c => String(c.annee) === data.annee).map(c => {
                const full = c.capacite != null && d.inscriptions.filter(i => i.classe === c.id && i.statut === 'ACTIVE').length >= Number(c.capacite)
                return <option key={String(c.id)} disabled={full} value={String(c.id)}>{title(c)}{full ? ' (complète)' : ''}</option>
              })}
            </select></Field>
          </> : <>
            {input('specialite', 'Spécialité', 150)}
            {input('dateEmbauche', "Date d'embauche", 10, 'date')}
            {courses.map((course, i) => <fieldset key={i} className="space-y-2 rounded-xl border p-3">
              <legend>Affectation {i + 1}</legend>
              <Field label="Classe"><select className={t.field} name="classe" required value={course.classe} onChange={e => setCourse(i,'classe',e.target.value)}>
                <option value="">Choisir une classe</option>
                {classes.map(c => <option key={String(c.id)} value={String(c.id)}>{title(c)}</option>)}
              </select></Field>
              <Field label="Matière"><select className={t.field} name="matiere" required value={course.matiere} onChange={e => setCourse(i,'matiere',e.target.value)}>
                <option value="">Choisir une matière</option>
                {d.matieres.map(m => <option key={String(m.id)} value={String(m.id)}>{m.nom}</option>)}
              </select></Field>
              <Field label="Coefficient"><input className={t.field} name="coefficient" type="number" min="0.0001" step="0.0001" required value={course.coefficient} onChange={e => setCourse(i,'coefficient',e.target.value)} /></Field>
              {courses.length > 1 && <button type="button" className={t.link} onClick={() => assign(courses.filter((_, j) => i !== j))}>Retirer cette affectation</button>}
            </fieldset>)}
            <button type="button" className={t.link} onClick={() => assign([...courses, emptyCourse()])}>Ajouter une affectation</button>
          </>}
        </>}
        {step === 3 && <>
          <h3>{data.prenom} {data.nom} · {data.role}</h3>
          <p>{data.email}</p>
          {!admin && <p>Matricule : {data.matricule || 'automatique'} · {data.telephone}</p>}
          {student && group && <><p>{data.dateNaissance} · {data.adresse}</p><p>{title(group)}</p></>}
          {data.role === 'ENSEIGNANT' && <><p>{data.specialite} · {data.dateEmbauche}</p>{courses.map((c,i) => <p key={i}>{courseLabel(c)}</p>)}</>}
          <Field label="Mot de passe temporaire">
            <input className={t.field} type="password" name="password" required minLength={10} maxLength={72}
              autoComplete="new-password" placeholder="10 caractères minimum" />
          </Field>
          <Field label="Confirmer le mot de passe">
            <input className={t.field} type="password" name="confirmation" required minLength={10} maxLength={72}
              autoComplete="new-password" />
          </Field>
          <p>Le compte sera actif dès la création. Le titulaire devra changer ce mot de passe à sa première connexion.</p>
        </>}
        <div className="flex gap-2">
          <button type="button" disabled={busy} className={t.link} onClick={() => {
            if (step === 1) close()
            else go(admin ? 1 : step - 1)
            warn('')
          }}>{step === 1 ? 'Annuler' : 'Retour'}</button>
          <Action disabled={busy}>{step === 3 ? 'Confirmer et créer' : 'Suivant'}</Action>
        </div>
      </>}
      {error && <p role="alert">{error}</p>}
    </form>
  </div>
}
