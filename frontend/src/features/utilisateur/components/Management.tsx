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
  const { session, d, refresh } = useSchool()
  const [edit, set] = useState<RecordData | null>(null),
    [q, search] = useState('')
  const columns = fields(path),
    admin = session.user.role === 'ADMIN'
  return (
    <>
      <div className="flex justify-between">
        <h1 className={t.heading}>{label(path)}</h1>
        {admin && (
          <Action icon="add" onClick={() => set({})}>
            Ajouter
          </Action>
        )}
      </div>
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
        <Search q={q} set={search} />
        <Table
          i={4}
          headers={[...columns.map((f) => label(f.key)), '']}
          rows={d[path]
            .map((r) => ({
              r,
              cells: columns.map((f) => format(d, f.type, r[f.key])),
            }))
            .filter(({ cells }) =>
              cells.join(' ').toLowerCase().includes(q.toLowerCase()),
            )
            .map(({ r, cells }) => [
              ...cells,
              admin &&
                !(path === 'utilisateurs' && r.id === session.user.id) && (
                  <Action outline onClick={() => set(r)}>
                    Modifier
                  </Action>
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
  const { session, run, profile } = useSchool()
  return (
    <Panel title={profile}>
      <p>{session.user.email}</p>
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
        <Action>Modifier et me déconnecter</Action>
      </form>
    </Panel>
  )
}
