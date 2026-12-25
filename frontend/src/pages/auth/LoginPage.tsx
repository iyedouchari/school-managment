import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      setErrorMessage(
        'Identifiants incorrects. Veuillez vérifier votre email et votre mot de passe.'
      );
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    const { user, error } = await login(trimmedEmail, trimmedPassword);
    setIsSubmitting(false);

    if (error || !user) {
      setErrorMessage(error || 'Identifiants incorrects.');
      return;
    }

    if (user.role === 'ADMIN') {
      navigate('/admin/dashboard');
    } else {
      navigate('/profil');
    }
  };

  return (
    <article className="w-full max-w-[440px] rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container p-gutter-xl flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Connexion à votre espace
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Accédez à votre portail Administrateur, Enseignant ou Élève du Lycée.
        </p>
      </header>

      {errorMessage && (
        <div
          id="login-alert"
          role="alert"
          className="rounded border border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container px-gutter-md py-3 flex items-center gap-gutter-sm"
        >
          <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
            error
          </span>
          <span id="login-alert-text" className="font-body text-body-sm">
            {errorMessage}
          </span>
        </div>
      )}

      <form id="login-form" onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            Adresse email
          </span>
          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
            >
              mail
            </span>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="prenom.nom@lycee.fr"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface pl-10 pr-3 py-2.5 font-body text-body-md placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:focus:border-dark-primary dark:focus:ring-dark-primary focus:outline-none"
            />
          </div>
        </label>

        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-sm">
            <label
              htmlFor="password"
              className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
            >
              Mot de passe
            </label>
            <Link
              to="/forgot-password"
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:underline"
            >
              Mot de passe oublié ?
            </Link>
          </div>
          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
            >
              lock
            </span>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Saisissez votre mot de passe"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface pl-10 pr-10 py-2.5 font-body text-body-md placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:focus:border-dark-primary dark:focus:ring-dark-primary focus:outline-none"
            />
            <button
              id="toggle-password"
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              className="absolute right-2.5 p-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-gutter-xs inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-95 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-opacity duration-120 whitespace-nowrap"
        >
          <span>{isSubmitting ? 'Connexion en cours�' : 'Se connecter'}</span>
        </button>
      </form>

      <footer className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm text-center">
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Pas encore de compte ?{' '}
          <Link
            to="/register"
            className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline focus-visible:outline-none focus-visible:underline"
          >
            Demander la création d&apos;un compte
          </Link>
        </p>
      </footer>
    </article>
  );
}
