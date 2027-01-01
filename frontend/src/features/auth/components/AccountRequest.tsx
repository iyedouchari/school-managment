import { login as signIn, TemporaryPassword } from '../api/authApi'
import { useState, type FormEvent } from 'react'
import { GraduationCap, ArrowRight } from 'lucide-react'
import { api, type Session } from '../../../api/axiosClient'
import { Button } from '../../../components/ui/button'

export const brand = (
  <div className="brand">
    <GraduationCap size={32} />
    school managment
  </div>
)
export function Auth({ login }: { login: (s: Session) => void }) {
  const [change, setChange] = useState(false)
  const [register, toggle] = useState(location.pathname === '/inscription')
  const [msg, set] = useState('')
  const [busy, busySet] = useState(false)
  function switchPage(next: boolean) {
    setChange(false)
    toggle(next)
    set('')
    history.replaceState({}, '', next ? '/inscription' : '/login')
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    busySet(true)
    try {
      const body = Object.fromEntries(new FormData(e.currentTarget))
      if (register) {
        const result = await api('auth/register', '', 'POST', body)
        switchPage(false)
        set(result.status === 'ACTIVE' ? "Compte activé. Vous pouvez vous connecter."
          : "Votre compte a été créé avec succès. Il est en attente de validation par l'administration.")
      } else login(await signIn(String(body.email), String(body.password),
        change ? String(body.replacement) : undefined))
    } catch (err) {
      if (err instanceof TemporaryPassword) setChange(true)
      set((err as Error).message)
    } finally {
      busySet(false)
    }
  }
  return (
    <main className="auth">
      <section className="cover">
        {brand}
        <div>
          <small>PORTAIL SCOLAIRE</small>
          <h1>
            La vie de
            <br />
            l’établissement,
            <br />
            <em>au quotidien.</em>
          </h1>
        </div>
        <svg viewBox="0 0 520 210" aria-hidden="true">
          <circle cx="373" cy="73" r="64" fill="#f4bc64" />
          <path d="M0 200V118H520V200" fill="#76b8a9" />
          <path d="M113 200V94L260 8L407 94V200" fill="#f8f4e5" />
          <path
            d="M89 109L260 8L431 109"
            stroke="#ee9066"
            strokeWidth="12"
            fill="none"
          />
          <circle cx="260" cy="77" r="27" fill="#15594f" />
          <path
            d="M260 59V77L274 84"
            stroke="white"
            strokeWidth="4"
            fill="none"
          />
          {[20, 65, 137, 182, 293, 338, 429, 474].map((x) => (
            <rect
              key={x}
              x={x}
              y="136"
              width="26"
              height="43"
              rx="3"
              fill="#144f49"
            />
          ))}
          <path d="M236 200V147A24 24 0 0 1 284 147V200" fill="#ee9066" />
        </svg>
      </section>
      <form onSubmit={submit} className="grid gap-5">
        <h2>{register ? 'Demande d’inscription' : 'Connexion'}</h2>
        <p>
          {register
            ? 'Votre compte sera validé par la direction.'
            : 'Accédez à votre espace scolaire.'}
        </p>
        {register && <>
          <label>Prénom<input name="firstName" required maxLength={100} /></label>
          <label>Nom<input name="lastName" required maxLength={100} /></label>
          <label>Profil<select name="role"><option value="ELEVE">Élève</option><option value="ENSEIGNANT">Enseignant</option></select></label>
        </>}
        <label>
          Adresse e-mail
          <input
            name="email"
            required
            type="email"
            placeholder="nom@ecole.fr"
            autoComplete="email"
          />
        </label>
        <label>
          Mot de passe
          <input
            name="password"
            type="password"
            required
            minLength={10}
            maxLength={72}
            placeholder="10 caractères minimum"
            autoComplete={register ? 'new-password' : 'current-password'}
          />
        </label>
        {change && <label>Nouveau mot de passe personnel
          <input name="replacement" type="password" minLength={10} maxLength={72} required autoComplete="new-password" />
        </label>}
        {msg && <p role="status">{msg}</p>}
        <Button disabled={busy}>
          {register ? 'Envoyer ma demande' : 'Se connecter'}
          <ArrowRight size={17} />
        </Button>
        <Button
          variant="ghost"
          type="button"
          onClick={() => switchPage(!register)}
        >
          {register ? 'Retour à la connexion' : 'Demander un compte'}
        </Button>
      </form>
    </main>
  )
}
