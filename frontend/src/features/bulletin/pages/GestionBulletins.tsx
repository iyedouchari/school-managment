import { useState } from 'react'
import { api } from '../../../api/axiosClient'
import { score, full } from '../../../utils/school'
import {
  Action,
  Heading,
  Table,
  Panel,
  Pick,
  Field,
  Link,
  Badge,
  t,
  design,
  muted,
  primary,
  useSchool,
} from '../../../components/shared'
export function Reports() {
  const { d, session, run, student, group, get, grades, current, busy } =
    useSchool()
  const [y, setY] = useState(current?.annee || 0),
    [p, setP] = useState(current?.id || 0),
    [c, setC] = useState(0),
    [status, setStatus] = useState('')
  const eligible = d.inscriptions.filter(
    (i) =>
      (!c || c === i.classe) && (!y || get('classes', i.classe)?.annee === y),
  )
  const rows = d.bulletins.filter(
    (b) =>
      eligible.some((x) => x.id === b.inscription) &&
      (!p || b.periode === p) &&
      (!status || b.statut === status),
  )
  const drafts = rows.filter((b) => b.statut === 'BROUILLON')
  const validated = rows.filter((b) => b.statut === 'VALIDE')
  const candidates = eligible.filter(
    (r) =>
      p &&
      grades(r.id, p).length &&
      !d.bulletins.some((b) => b.inscription === r.id && b.periode === p),
  )
  const batch = (publish: boolean, validate = false) => {
    if (!p) return
    const payload = publish || validate
      ? (publish ? validated : drafts).map((b) => ({
          id: b.id,
          inscription: b.inscription,
          periode: b.periode,
          statut: publish ? 'PUBLIE' : 'VALIDE',
          appreciation: b.appreciation,
        }))
      : candidates.map((i) => ({
          inscription: i.id,
          periode: p,
          statut: 'BROUILLON',
        }))
    if (!payload.length) return
    const prompt = validate
      ? 'Valider les ' + payload.length + ' bulletin(s) en brouillon de cette sélection ?'
      : publish
        ? 'Publier définitivement les ' + payload.length + ' bulletin(s) validé(s) de cette sélection ?'
        : 'Générer ' + payload.length + ' bulletin(s) en brouillon pour cette période ?'
    if (!confirm(prompt)) return
    run(
      () => api('bulletins/lot', session.token, 'POST', payload),
      validate
        ? 'Bulletins valid\u00e9s.'
        : publish
          ? 'Bulletins publiés.'
          : 'Brouillons générés.',
    )
  }
  const periodHint = !p
    ? 'Sélectionnez une période pour générer, valider ou publier des bulletins.'
    : ''
  return (
    <>
      <Heading
        i={12}
        sub="Préparation, vérification et publication officielle par période académique"
      >
        <Action
          disabled={busy || !drafts.length || !p}
          title={
            periodHint ||
            (!drafts.length
              ? 'Aucun bulletin en brouillon dans la sélection actuelle.'
              : '')
          }
          onClick={() => batch(false, true)}
        >
          Valider les brouillons
        </Action>
        <Action
          icon="publish"
          outline
          disabled={busy || !validated.length || !p}
          title={
            periodHint ||
            (!validated.length
              ? 'Aucun bulletin validé à publier dans la sélection actuelle.'
              : '')
          }
          onClick={() => batch(true)}
        >
          Publier les bulletins validés
        </Action>
        <Action
          icon="auto_awesome"
          disabled={busy || !p || !candidates.length}
          title={
            periodHint ||
            (!candidates.length
              ? 'Aucun dossier éligible avec notes à générer pour cette sélection.'
              : '')
          }
          onClick={() => batch(false)}
        >
          Générer les bulletins
        </Action>
      </Heading>
      <section className={design(12).sections[1]}>
        <Field label="Année scolaire">
          <Pick
            rows={d['annees-scolaires']}
            format={(x) => x.libelle}
            all="Toutes les années"
            value={y}
            set={(v) => {
              setY(v)
              setC(0)
              setP(0)
            }}
          />
        </Field>
        <Field label="Période">
          <Pick
            rows={d.periodes.filter((x) => !y || x.annee === y)}
            all="Toutes les périodes"
            value={p}
            set={setP}
          />
        </Field>
        <Field label="Classe">
          <Pick
            rows={d.classes.filter((x) => !y || x.annee === y)}
            all="Toutes les classes"
            value={c}
            set={setC}
          />
        </Field>
        <Field label="Statut">
          <select
            className={t.field}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Tous les statuts</option>
            <option value="PUBLIE">Publié</option>
            <option value="VALIDE">Validé</option>
            <option value="BROUILLON">Brouillon</option>
          </select>
        </Field>
      </section>
      <Panel
        title={
          'Bulletins • ' + (get('periodes', p)?.nom || 'Toutes les périodes')
        }
        extra={
          validated.length + ' valid\u00e9s / ' + (rows.length - validated.length - drafts.length) +
          ' publiés • ' +
          drafts.length +
          ' brouillons'
        }
      >
        {!p ? (
          <p className={muted}>
            Choisissez une période pour générer, valider ou publier des bulletins (les boutons restent désactivés sans période sélectionnée).
          </p>
        ) : (
          <p className={muted}>
            {candidates.length} dossier(s) avec notes à générer · {drafts.length} brouillon(s) à valider · {validated.length} validé(s) à publier
            {status ? ' (filtre Statut actif : passez sur « Tous les statuts » pour agir sur les autres statuts).' : '.'}
          </p>
        )}
        <Table
          i={12}
          rows={rows.map((b) => [
            'BUL-' + b.id + ' • ' + get('periodes', b.periode)?.nom,
            full(student(b)),
            group(get('inscriptions', b.inscription)),
            score(b.moyenne),
            <Badge warn={b.statut === 'BROUILLON'}>
              {b.statut === 'PUBLIE' ? 'Publié' : b.statut === 'VALIDE' ? 'Valid\u00e9' : 'Brouillon'}
            </Badge>,
            <Link className={primary} to={String(b.id)}>
              {b.statut === 'PUBLIE' ? 'Consulter' : 'Aperçu & publication'} →
            </Link>,
          ])}
        />
      </Panel>
    </>
  )
}
