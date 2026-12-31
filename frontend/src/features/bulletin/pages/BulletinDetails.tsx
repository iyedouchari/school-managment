import { useState } from 'react'
import { api } from '../../../api/axiosClient'
import {
  type Row,
  date,
  number,
  score,
  full,
  mention,
} from '../../../utils/school'
import {
  Action,
  Heading,
  Table,
  Panel,
  Badge,
  Missing,
  t,
  design,
  muted,
  useParams,
  useSchool,
} from '../../../components/shared'
export function Report({ personal = false }: { personal?: boolean }) {
  const { id } = useParams(),
    { get, student, session, group, period, run, busy } = useSchool()
  const b = get('bulletins', Number(id))
  const [text, set] = useState(b?.appreciation || '')
  if (!b) return <Missing />
  const pupil = student(b),
    snapshot = b.snapshot ? JSON.parse(b.snapshot) : null,
    lines = Object.values(snapshot?.subjects || {}) as Row[]
  const draft = b.statut === 'BROUILLON',
    status = b.statut === 'VALIDE' ? 'Valid\u00e9' : draft ? 'Brouillon' : 'Publié • ' + date(b.publication)
  const info =
    full(pupil) +
    ' • ' +
    group(get('inscriptions', b.inscription)) +
    ' • Matricule ' +
    pupil?.matricule
  const rank = snapshot ? snapshot.rang + ' / ' + snapshot.effectif : '—'
  const save = (publish: boolean, validate = false) => {
    if (publish && !confirm('Publier ce bulletin définitivement ?')) return
    run(
      () =>
        api('bulletins/' + id, session.token, 'PUT', {
          inscription: b.inscription,
          periode: b.periode,
          appreciation: text,
          statut: publish ? 'PUBLIE' : validate ? 'VALIDE' : 'BROUILLON',
        }),
      validate ? 'Bulletin valid\u00e9.' : publish ? 'Bulletin publié.' : 'Brouillon actualisé.',
    )
  }
  return (
    <>
      <Heading
        i={personal ? 6 : 8}
        title={
          personal
            ? 'Bulletin scolaire — ' + period(b.periode)
            : 'Bulletin scolaire — ' + full(pupil)
        }
        sub={status}
      >
        {b.statut === 'PUBLIE' && (
          <Action outline icon="download" disabled={busy}
            onClick={() => run(() => api('bulletins/' + b.id + '/pdf', session.token))}>
            Télécharger le PDF
          </Action>
        )}
        <Action outline icon="picture_as_pdf" onClick={() => window.print()}>
          Imprimer / PDF
        </Action>
        {!personal && draft && (
          <Action outline disabled={busy} onClick={() => save(false, true)}>
            Valider le bulletin
          </Action>
        )}
        {!personal && b.statut === 'VALIDE' && (
          <Action disabled={busy} icon="publish" onClick={() => save(true)}>
            Publier le bulletin
          </Action>
        )}
      </Heading>
      <Panel
        title={'Bulletin • ' + period(b.periode)}
        extra={<Badge>{mention(b.moyenne)}</Badge>}
      >
        <p>{info}</p>
        <div className={design(6).sections[1]}>
          {[
            'Moyenne générale',
            'Moyenne de classe',
            'Classement',
            'Assiduité',
          ].map((x, j) => (
            <div key={x} className={design(6).articles[j] || t.panel}>
              <p className={muted}>{x}</p>
              <b>
                {
                  [
                    score(b.moyenne),
                    score(snapshot?.classe),
                    rank,
                    b.details.split('\n').at(-1),
                  ][j]
                }
              </b>
            </div>
          ))}
        </div>
        <h2 className={t.h2}>Relevé détaillé par discipline</h2>
        {lines.length ? (
          <Table
            i={personal ? 6 : 8}
            pageSize={lines.length}
            rows={lines.map((x) => [
              <div>
                {x.nom}
                <p className={muted}>{x.enseignant}</p>
              </div>,
              x.coefficient,
              number(x.moyenne),
              number(x.classe),
              ...(personal
                ? [number(x.minimum) + ' / ' + number(x.maximum)]
                : []),
              x.commentaire || '—',
            ])}
          />
        ) : (
          <pre className="whitespace-pre-wrap">{b.details}</pre>
        )}
        <h2 className={t.h2}>Appréciation générale du conseil de classe</h2>
        {!personal && draft ? (
          <>
            <textarea
              maxLength={1000}
              value={text}
              className={t.field}
              onChange={(e) => set(e.target.value)}
            />
            <Action outline disabled={busy} onClick={() => save(false)}>
              Actualiser le brouillon
            </Action>
          </>
        ) : (
          <p>{b.appreciation || '—'}</p>
        )}
      </Panel>
    </>
  )
}
