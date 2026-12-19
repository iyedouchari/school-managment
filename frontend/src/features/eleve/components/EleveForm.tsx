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
          : ['ACTIVE', 'CLOTUREE'],
    type:
      path === 'ressources'
        ? ['SUPPORT', 'DEVOIR']
        : ['Contrôle', 'Examen', 'Devoir', 'Projet', 'Oral'],
  }
  const inputs = fields(path)
  if (path === 'utilisateurs' && !row.id)
    inputs.push({ key: 'password', type: 'password', required: true })
  function choices(type: string) {
    let rows = data[type] || []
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
        {inputs.map(({ key, type, required }) => {
          const props = {
            name: key,
            required,
            defaultValue: String(row[key] ?? ''),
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
                  disabled={!!row.id && !!schema[type] && key !== 'salle'}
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
                  maxLength={240}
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
