import { useState, type FormEvent } from 'react'
import { type Session } from '../../../api/axiosClient'
import { Icon, Action, Field, t, design } from '../../../components/shared'
import { login } from '../api/authApi'
import { AuthLayout } from '../../../layouts/AuthLayout'
import { brand, Theme } from '../../../components/shared/Brand'
export function LoginPage({ enter }: { enter: (s: Session) => void }) {
  const [msg, set] = useState(''),
    [visible, show] = useState(false),
    [busy, wait] = useState(false)
  const s = design(3)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const { email, password } = Object.fromEntries(
      new FormData(e.currentTarget),
    )

    wait(true)
    try {
      enter(await login(String(email), String(password)))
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
          <h1 className={t.heading}>{s.title}</h1>
          <p className={t.subtitle}>
            Accédez à votre portail Administrateur, Enseignant ou Élève.
          </p>
        </div>
        <form className="grid gap-4" onSubmit={submit}>
          {msg && <p role="status">{msg}</p>}
          <Field label="Adresse email">
            <input
              className={t.field}
              required
              name="email"
              type="email"
              autoComplete="email"
            />
          </Field>
          <Field label="Mot de passe">
            <div className="relative">
              <input
                className={t.field}
                name="password"
                required
                minLength={10}
                type={visible ? 'text' : 'password'}
                autoComplete="current-password"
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
          <Action disabled={busy}>Se connecter</Action>
        </form>
      </section>
    </AuthLayout>
  )
}
