import { useState, type FormEvent } from 'react'
import { Button } from '../../../components/ui/button'
import { api, type RecordData, type Data } from '../../../api/axiosClient'
import { show } from '../../../utils/labels'

export function Roster({
  event,
  grades,
  data,
  token,
  close,
  refresh,
}: {
  event: RecordData
  grades: boolean
  data: Data
  token: string
  close: () => void
  refresh: () => Promise<void>
}) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const path = grades ? 'evaluations' : 'seances'
  const target = grades ? 'notes' : 'absences'
  const key = grades ? 'evaluation' : 'seance'
  const course = data.affectations.find((a) => a.id === event.affectation)
  const rows = data.inscriptions
    .filter((i) => i.classe === course?.classe && i.statut === 'ACTIVE')
    .map((i) => ({
      i,
      current: data[target].find(
        (r) => r[key] === event.id && r.inscription === i.id,
      ),
    }))
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const updates = rows.flatMap(({ i, current }) => {
      const value = form.get(String(i.id))
      if (!value) return []
      return [
        {
          id: current?.id,
          inscription: i.id,
          ...(grades
            ? { valeur: Number(value), commentaire: current?.commentaire ?? null }
            : {
                statut: value,
                justification: form.get('motif' + i.id) || null,
              }),
        },
      ]
    })
    setBusy(true)
    try {
      await api(path + '/' + event.id + '/' + target, token, 'PUT', updates)
      await refresh()
      close()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="veil">
      <form onSubmit={submit} className="panel editor">
        <h2>
          {grades ? 'Saisir les notes sur ' + event.bareme : 'Faire l’appel'}
        </h2>
        <p>{show(data, path, event)}</p>
        {rows.map(({ i, current }) => (
          <div key={String(i.id)}>
            <label>
              {show(data, 'inscriptions', i)}
              {grades ? (
                <input
                  type="number"
                  min="0"
                  step="0.0001"
                  max={String(event.bareme)}
                  name={String(i.id)}
                  required={!!current}
                  defaultValue={String(current?.valeur ?? '')}
                />
              ) : (
                <select
                  name={String(i.id)}
                  defaultValue={String(current?.statut ?? 'PRESENT')}
                >
                  <option>PRESENT</option>
                  <option>ABSENT</option>
                  <option>RETARD</option>
                    <option>JUSTIFIE</option>
                </select>
              )}
            </label>
            {!grades && (
              <input
                name={'motif' + i.id}
                maxLength={1000}
                  placeholder="Justification"
                defaultValue={String(current?.justification ?? '')}
              />
            )}
          </div>
        ))}
        {!rows.length && <p>Aucune inscription active dans cette classe.</p>}
        {error && <p role="alert">{error}</p>}
        <Button disabled={busy || !rows.length}>Enregistrer</Button>
        <Button type="button" variant="outline" onClick={close}>
          Fermer
        </Button>
      </form>
    </div>
  )
}
