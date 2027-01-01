import { useState, type FormEvent } from 'react'
import { api, type Session } from '../../../api/axiosClient'
import { Icon, Action, Field, t, design } from '../../../components/shared'
import { login, TemporaryPassword } from '../api/authApi'
import { AuthLayout } from '../../../layouts/AuthLayout'
import { brand, Theme } from '../../../components/shared/Brand'
export function LoginPage({ enter }: { enter: (s: Session) => void }) {
  const [msg, set] = useState(''),
    [ok, setOk] = useState(false),
    [visible, show] = useState(false),
    [busy, wait] = useState(false)
  const [recover, setRecover] = useState(['/forgot-password', '/reset-password'].includes(location.pathname))
  const [activation, setActivation] = useState(false)
  const [register, setRegister] = useState(location.pathname === '/register')
  const [change, setChange] = useState(false)
  const s = design(3)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const { email, password } = Object.fromEntries(
      new FormData(e.currentTarget),
    )

    wait(true)
    try {
      if (recover) {
        await api('auth/reset-password', '', 'POST', {
          email, code: new FormData(form).get('code'), newPassword: password,
        })
        setRecover(false)
        form.reset()
        setOk(true)
        set('Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe.')
      } else if (register) {
        const data = new FormData(form)
        const result = await api('auth/register', '', 'POST', {
          email, password, firstName: data.get('firstName'), lastName: data.get('lastName'), role: data.get('role'), activationCode: activation ? data.get('activationCode') : undefined,
        })
        setActivation(false)
        setRegister(false)
        form.reset()
        setOk(true)
        set(result.status === 'ACTIVE'
          ? 'Votre compte est activé. Vous pouvez vous connecter.'
          : "Votre compte a été créé avec succès. Il est en attente de validation par l'administration.")
      } else {
        setOk(false)
        const replacement = change ? String(new FormData(form).get('replacement')) : undefined
        if (change && replacement === password) throw Error('Choisissez un mot de passe différent.')
        enter(await login(String(email), String(password), replacement))
      }
    } catch (error) {
      if (error instanceof TemporaryPassword) setChange(true)
      setOk(false)
      const message = (error as Error).message
      set(
        register && message.startsWith('Doublon')
          ? 'Cette adresse email est déjà enregistrée. Si votre demande a déjà été envoyée, patientez le temps de sa validation par un administrateur.'
          : activation
            ? "Vérifiez le code d'activation, votre identité et le profil demandé."
            : message,
      )
    } finally {
      wait(false)
    }
  }
  return (
    <AuthLayout>
      {' '}
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Connexion"
        className={s.sections[0]}
      >
        <div className="flex justify-between">
          {brand}
          <Theme />
        </div>
        <div>
          <h1 className={t.heading}>{recover ? 'R\u00e9initialisation' : activation ? 'Activer mon compte' : register ? 'Demande de compte' : s.title}</h1>
          <p className={t.subtitle}>
            Accédez à votre portail Administrateur, Enseignant ou Élève.
          </p>
        </div>
        <form className="grid gap-4" onSubmit={submit}>
          {msg && (
            <div
              role="status"
              className={
                'rounded border-l-4 p-3 text-body-sm ' +
                (ok
                  ? 'border-light-secondary bg-light-surface-container text-light-on-surface dark:bg-dark-surface-container dark:text-dark-on-surface'
                  : 'border-light-error bg-light-surface-container text-light-error dark:bg-dark-surface-container dark:text-dark-error')
              }
            >
              <p className="font-semibold mb-0.5">
                {ok ? 'Confirmation' : 'Attention'}
              </p>
              <p>{msg}</p>
            </div>
          )}
          {register && (
            <>
              <Field label={"Pr\u00e9nom"}>
                <input className={t.field} name="firstName" maxLength={100} autoComplete="given-name" required />
              </Field>
              <Field label="Nom">
                <input className={t.field} name="lastName" maxLength={100} autoComplete="family-name" required />
              </Field>
              <Field label={"Profil demand\u00e9"}>
                <select className={t.field} name="role" defaultValue="ELEVE">
                  <option value="ELEVE">{"\u00c9l\u00e8ve"}</option>
                  <option value="ENSEIGNANT">Enseignant</option>
                </select>
              </Field>
            </>
          )}
          {activation && (
            <Field label="Code remis par la direction">
              <input className={t.field} name="activationCode" required autoComplete="one-time-code" maxLength={64} />
            </Field>
          )}
          <Field label="Adresse email">
            <input
              className={t.field}
              required
              name="email"
              type="email"
              autoComplete="email"
            />
          </Field>
          {recover && (
            <Field label="Code remis par la direction (15 min)">
              <input className={t.field} name="code" autoComplete="one-time-code" required />
            </Field>
          )}
          <Field label={change ? 'Mot de passe temporaire' : recover ? 'Nouveau mot de passe' : 'Mot de passe'}>
            <div className="relative">
              <input
                className={t.field}
                name="password"
                required
                minLength={10}
                type={visible ? 'text' : 'password'}
                autoComplete={register || recover ? 'new-password' : 'current-password'}
              />
              <button
                type="button"
                className="absolute right-3 top-2"
                aria-label="Afficher le mot de passe"
                onClick={() => show(!visible)}
              >
                <Icon name={visible ? 'visibility_off' : 'visibility'} />
              </button>
            </div>
          </Field>
          {change && (
            <Field label="Nouveau mot de passe personnel">
              <input className={t.field} name="replacement" type="password" minLength={10} maxLength={72}
                autoComplete="new-password" required />
            </Field>
          )}
          <Action disabled={busy}>{change ? 'Modifier et se connecter' : recover ? 'Modifier le mot de passe' : activation ? 'Activer mon compte' : register ? 'Demander un compte' : 'Se connecter'}</Action>
          <button type="button" disabled={busy} className={t.link} onClick={() => {
            set('')
            setOk(false)
            setRecover(false)
            setChange(false)
            setActivation(false)
            setRegister(!register)
          }}>
            {register ? 'Retour à la connexion' : 'Créer un compte'}
          </button>
          {!register && !recover && !change && (
            <button className={t.link} type="button" disabled={busy} onClick={() => {
              set('')
              setOk(false)
              setActivation(true)
              setRegister(true)
            }}>
              Activer un dossier préinscrit
            </button>
          )}
          {!register && (
            <button className={t.link} type="button" disabled={busy} onClick={() => {
              set('')
              setOk(false)
              setChange(false)
              setRecover(!recover)
            }}>
              {recover ? 'Retour' : 'Mot de passe oubli\u00e9 ?'}
            </button>
          )}
        </form>
      </section>
    </AuthLayout>
  )
}
