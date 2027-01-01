import { CreateAccount } from './CreateAccount'
import { useState } from 'react'
import { Editor } from '../../eleve/components/EleveForm'
import { fields, format, label } from '../../../utils/labels'
import { api, type RecordData } from '../../../api/axiosClient'
import {
  Panel,
  Action,
  Link,
  Search,
  Table,
  t,
  Field,
  useSchool,
} from '../../../components/shared'
export function Management({
  path,
  structure,
}: {
  path: string
  structure: string[]
}) {
  const { session, d, refresh, run, busy } = useSchool()
  const [creating, create] = useState(false)
  const [edit, set] = useState<RecordData | null>(null),
    [q, search] = useState('')
  const [archives, showArchives] = useState(false)
  const history = d[path + '-archives'] || []
  const hasArchives = history.length > 0
  const viewingArchives = archives && hasArchives
  const rows = viewingArchives ? history : (d[path + '-actifs'] ?? d[path])
  const display = viewingArchives ? {
    ...d,
    eleves: [...d.eleves, ...d['eleves-archives']],
    enseignants: [...d.enseignants, ...d['enseignants-archives']],
  } : d
  function remove(row: RecordData) {
    const message = path === 'utilisateurs'
      ? 'Supprimer définitivement le compte ' + row.email + ' ? ' +
        (row.role === 'ADMIN' ? '' : 'La fiche et les ' +
          (row.role === 'ELEVE' ? 'inscriptions' : 'affectations') +
          ' sans historique seront supprimées. Les données scolaires liées seront archivées.')
      : 'Supprimer cette ligne de ' + label(path) + ' ?'
    if (!confirm(message)) return
    const url = path + '/' + row.id
    run(() => api(url, session.token, 'DELETE'), 'Suppression effectuée.')
  }
  const columns = fields(path),
    admin = session.user.role === 'ADMIN'
  return (
    <>
      <div className="flex justify-between">
        <h1 className={t.heading}>{label(path)}</h1>
        {admin && (
          <Action icon="add" onClick={() => path === 'utilisateurs' ? create(true) : set({})}>
            Ajouter
          </Action>
        )}
      </div>
      {creating && <CreateAccount close={() => create(false)} />}
      {structure.includes(path) && (
        <nav className="flex flex-wrap gap-2">
          {structure.map((x) => (
            <Link
              className={path === x ? t.active : t.link}
              key={x}
              to={'/admin/' + x}
            >
              {label(x)}
            </Link>
          ))}
        </nav>
      )}
      <Panel>
        {hasArchives && (
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={archives} onChange={e => showArchives(e.target.checked)} />
            Archives des comptes supprimés
          </label>
        )}
        <Search q={q} set={search} />
        <Table
          i={4}
          headers={[...columns.map((f) => label(f.key)), '']}
          rows={rows
            .map((r) => ({
              r,
              cells: columns.map((f) => format(display, f.type, r[f.key])),
            }))
            .filter(({ cells }) =>
              cells.join(' ').toLowerCase().includes(q.toLowerCase()),
            )
            .map(({ r, cells }) => [
              ...cells,
              admin && !viewingArchives &&
                !(path === 'utilisateurs' && r.id === session.user.id) && (
                  <div className="flex gap-2 whitespace-nowrap">
                    <Action outline className="whitespace-nowrap shrink-0" onClick={() => set(r)}>Modifier</Action>
                    {path === 'utilisateurs' && r.actif && r.role !== 'ADMIN' && (
                      <Action outline className="whitespace-nowrap shrink-0" disabled={busy} onClick={() => {
                        if (!confirm('Identit\u00e9 de ' + r.email + ' v\u00e9rifi\u00e9e ?')) return
                        run(async () => {
                          const { code } = await api('auth/recovery/' + r.id, session.token, 'POST')
                          prompt('Code personnel valable 15 minutes. Remettez-le uniquement au titulaire.', code)
                        })
                      }}>
                        Code de secours
                      </Action>
                    )}
                    {!['annees-scolaires', 'periodes'].includes(path) && (
                      <Action outline className="whitespace-nowrap shrink-0" disabled={busy} onClick={() => remove(r)}>
                        Supprimer
                      </Action>
                    )}
                  </div>
                ),
            ])}
        />
      </Panel>
      {edit && (
        <Editor
          path={path}
          row={edit}
          data={d}
          close={() => set(null)}
          save={async (body) => {
            await api(
              path + (edit.id ? '/' + edit.id : ''),
              session.token,
              edit.id ? 'PUT' : 'POST',
              body,
            )
            await refresh()
          }}
        />
      )}
    </>
  )
}
export function Profile({ exit }: { exit: () => void }) {
  const { d, session, run, profile, busy } = useSchool()
  const isStudent = session.user.role === 'ELEVE'
  const isTeacher = session.user.role === 'ENSEIGNANT'
  const contact = isStudent
    ? d.eleves.find((x) => x.utilisateur === session.user.id)
    : isTeacher
      ? d.enseignants.find((x) => x.utilisateur === session.user.id)
      : undefined
  return (
    <Panel title={profile}>
      <p>{session.user.email}</p>
      {(isStudent || isTeacher) && contact && (
        <form
          key={contact.id + '-' + (contact.telephone || '') + '-' + (contact.adresse || '')}
          className="grid gap-4 max-w-md mb-6"
          onSubmit={(e) => {
            e.preventDefault()
            const body = Object.fromEntries(new FormData(e.currentTarget))
            run(
              () => api('auth/profile', session.token, 'PUT', body),
              'Coordonnées mises à jour.',
            )
          }}
        >
          <Field label="Téléphone">
            <input
              className={t.field}
              type="text"
              name="telephone"
              maxLength={30}
              defaultValue={contact.telephone || ''}
            />
          </Field>
          {isStudent && (
            <Field label="Adresse">
              <input
                className={t.field}
                type="text"
                name="adresse"
                maxLength={500}
                defaultValue={contact.adresse || ''}
              />
            </Field>
          )}
          <Action disabled={busy}>Enregistrer mes coordonnées</Action>
        </form>
      )}
      <form
        className="grid gap-4 max-w-md"
        onSubmit={(e) => {
          e.preventDefault()
          const body = Object.fromEntries(new FormData(e.currentTarget))
          run(async () => {
            await api('auth/password', session.token, 'POST', body)
            exit()
          })
        }}
      >
        <Field label="Mot de passe actuel">
          <input className={t.field} type="password" name="previous" required />
        </Field>
        <Field label="Nouveau mot de passe">
          <input
            className={t.field}
            type="password"
            name="password"
            minLength={10}
            required
          />
        </Field>
        <Action disabled={busy}>Modifier et me déconnecter</Action>
      </form>
    </Panel>
  )
}
