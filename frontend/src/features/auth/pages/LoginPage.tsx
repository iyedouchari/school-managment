import { useState, type FormEvent } from 'react'
import { api, type Session } from '../../../api/axiosClient'
import { Icon, Action, Field, t, design } from '../../../components/shared'
import { login } from '../api/authApi'
import { AuthLayout } from '../../../layouts/AuthLayout'
import { brand, Theme } from '../../../components/shared/Brand'
export function LoginPage({ enter }: { enter: (s: Session) => void }) {
  const [msg, set] = useState(''),
    [visible, show] = useState(false),
    [busy, wait] = useState(false)
  const [recover, setRecover] = useState(['/forgot-password', '/reset-password'].includes(location.pathname))
  const [register, setRegister] = useState(location.pathname === '/register')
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
        set('Mot de passe modifi\u00e9. Connectez-vous.')
      } else if (register) {
        const data = new FormData(form)
        await api('auth/register', '', 'POST', {
          email, password, firstName: data.get('firstName'), lastName: data.get('lastName'), role: data.get('role'),
        })
        setRegister(false)
        form.reset()
        set('Demande enregistr\u00e9e. Un administrateur doit l\u2019activer avant la connexion.')
      } else {
        enter(await login(String(email), String(password)))
      }
    } catch (error) {
      set((error as Error).message)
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
          <h1 className={t.heading}>{recover ? 'R\u00e9initialisation' : register ? 'Demande de compte' : s.title}</h1>
          <p className={t.subtitle}>
            Accédez à votre portail Administrateur, Enseignant ou Élève.
          </p>
        </div>
        <form className="grid gap-4" onSubmit={submit}>
          {msg && <p role="status">{msg}</p>}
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
          <Field label={recover ? 'Nouveau mot de passe' : 'Mot de passe'}>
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
          <Action disabled={busy}>{recover ? 'Modifier le mot de passe' : register ? 'Demander un compte' : 'Se connecter'}</Action>
          <button type="button" disabled={busy} className={t.link} onClick={() => {
            set('')
            setRecover(false)
            setRegister(!register)
          }}>
            {register ? 'Retour \u00e0 la connexion' : 'Cr\u00e9er un compte'}
          </button>
          {!register && (
            <button className={t.link} type="button" disabled={busy} onClick={() => {
              set('')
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
