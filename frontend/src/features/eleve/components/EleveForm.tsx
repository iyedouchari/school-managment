import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { Button } from '../../../components/ui/button'
import { fields, label, show } from '../../../utils/labels'
import { schema } from '../../../lib/schema'
import type { Data, RecordData } from '../../../api/axiosClient'

export function Editor({
  path,
  data,
  row,
  close,
  save,
}: {
  path: string
  data: Data
  row: RecordData
  close: () => void
  save: (body: RecordData) => Promise<void>
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [values, setValues] = useState(row)
  const options: Record<string, string[]> = {
    role: ['ELEVE', 'ENSEIGNANT', 'ADMIN'],
    statut:
      path === 'bulletins'
        ? row.id
          ? ['BROUILLON', 'PUBLIE']
          : ['BROUILLON']
        : path === 'absences'
          ? ['PRESENT', 'ABSENT', 'RETARD']
          : ['ACTIVE', 'CLOTUREE', 'ANNULEE', 'TERMINEE', 'TRANSFEREE'],
    type:
      path === 'seances'
        ? ['COURS', 'TP', 'EXAMEN', 'AUTRE']
        : path === 'ressources'
          ? ['SUPPORT', 'DEVOIR', 'COURS', 'EXERCICE', 'CORRECTION', 'DOCUMENT', 'AUTRE']
          : ['Contrôle', 'Examen', 'Devoir', 'Projet', 'Oral'],
  }
  const pre = path === 'utilisateurs' && !!row.preinscription
  const managed = path === 'utilisateurs' && (pre ||
    ['EN_ATTENTE', 'REFUSE', 'PREINSCRIT'].includes(String(row.etat)))
  const automaticNumber = path === 'eleves' || path === 'enseignants'
  const inputs = fields(path).filter(({ key }) =>
    !(managed && key === 'actif') && !(automaticNumber && key === 'matricule'),
  )
  if (pre) options.role = ['ELEVE', 'ENSEIGNANT']
  if (path === 'utilisateurs' && !row.id && !pre)
    inputs.push({ key: 'password', type: 'password', required: true })
  function choices(type: string) {
    let rows = data[type] || []
    if (!row.id && (type === 'eleves' || type === 'enseignants'))
      rows = rows.filter(profile => profile.utilisateur != null)
    if (type === 'utilisateurs')
      rows = rows.filter(
        (u) => u.role === (path === 'eleves' ? 'ELEVE' : 'ENSEIGNANT'),
      )
    if (type === 'inscriptions' && path !== 'bulletins') {
      const event =
        path === 'notes'
          ? data.evaluations.find((e) => e.id === values.evaluation)
          : data.seances.find((s) => s.id === values.seance)
      const course = data.affectations.find((a) => a.id === event?.affectation)
      rows = rows.filter(
        (i) => i.classe === course?.classe && i.statut === 'ACTIVE',
      )
    }
    return rows
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    try {
      const form = new FormData(e.currentTarget)
      const body: RecordData = {}
      for (const { key, type } of inputs) {
        if (row.locked === key) { body[key] = row[key]; continue }
        const v = form.get(key)
        if (type === 'f') {
          if (v instanceof File && v.size) {
            if (v.size > 5000000) throw Error('Le PDF dépasse 5 Mo.')
            body[key] = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader()
              reader.onload = () => resolve(String(reader.result).split(',')[1])
              reader.onerror = reject
              reader.readAsDataURL(v)
            })
          }
        } else if (type === 'b') body[key] = !!v
        else if (schema[type] && row.id && key !== 'salle') body[key] = row[key]
        else
          body[key] =
            v === ''
              ? null
              : schema[type] || ['i', 'n'].includes(type)
                ? Number(v)
                : String(v)
      }
      if (managed) body.actif = false
      await save(body)
      close()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="veil">
      <form className="panel editor" onSubmit={submit}>
        <div className="flex justify-between items-center">
          <h2>
            {row.id ? 'Modifier' : 'Ajouter'} · {label(path)}
          </h2>
          <Button
            type="button"
            variant="ghost"
            onClick={close}
            aria-label="Fermer"
          >
            <X />
          </Button>
        </div>
        {automaticNumber && (
          <p>Matricule : {row.matricule || "attribu\u00e9 automatiquement lors de l'enregistrement"}</p>
        )}
        {inputs.map(({ key, type, required }) => {
          const props = {
            name: key,
            required: required || (pre && ['nom', 'prenom'].includes(key)),
            defaultValue: type === 't' ? String(row[key] ?? '').slice(0, 16) : String(row[key] ?? (path === 'seances' && key === 'type' ? 'COURS' : '')),
          }
          return (
            <label key={key}>
              {label(key)}
              {!required ? ' (facultatif)' : ''}
              {type === 'b' ? (
                <input name={key} type="checkbox" defaultChecked={!!row[key]} />
              ) : schema[type] || options[key] ? (
                <select
                  {...props}
                  disabled={(!!row.locked && key === row.locked) || !!row.id && !!schema[type] && key !== 'salle'}
                  onChange={(e) =>
                    setValues({ ...values, [key]: Number(e.target.value) })
                  }
                >
                  <option value="">Sélectionner…</option>
                  {schema[type]
                    ? choices(type).map((x) => (
                        <option key={String(x.id)} value={String(x.id)}>
                          {show(data, type, x)}
                        </option>
                      ))
                    : options[key].map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : type === 'l' ? (
                <textarea {...props} />
              ) : type === 'f' ? (
                <input name={key} type="file" accept="application/pdf" />
              ) : (
                <input
                  {...props}
                  type={
                    (
                      {
                        i: 'number',
                        n: 'number',
                        d: 'date',
                        t: 'datetime-local',
                      } as Record<string, string>
                    )[type] ||
                    (['email', 'password'].includes(key) ? key : 'text')
                  }
                  minLength={key === 'password' ? 10 : 1}
                  maxLength={{
                    email: 254, password: 72, matricule: 30, libelle: 30,
                    numero: 30, code: 30, specialite: 150, telephone: 30,
                    type: 50, adresse: 500, description: 500,
                    nom: path === 'periodes' ? 50 : path === 'niveaux' ? 80 : path === 'matieres' ? 120 : 100,
                  }[key] ?? 100}
                  step={type === 'n' ? '0.0001' : undefined}
                  min={
                    key === 'valeur'
                      ? 0
                      : type === 'i'
                        ? 1
                        : type === 'n'
                          ? 0.0001
                          : undefined
                  }
                />
              )}
            </label>
          )
        })}
        {error && <p role="alert">{error}</p>}
        <Button disabled={busy}>Enregistrer</Button>
      </form>
    </div>
  )
}
