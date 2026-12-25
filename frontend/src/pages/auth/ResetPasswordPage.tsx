import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const hasMinLength = password.length >= 8;
  const hasUpperAndDigit = /[A-Z]/.test(password) && /\d/.test(password);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim() || !email.includes('@')) {
      setSubmitted(false);
      setErrorMessage('Veuillez saisir votre adresse email.');
      return;
    }

    if (!hasMinLength || !hasUpperAndDigit) {
      setSubmitted(false);
      setErrorMessage(
        'Le mot de passe doit contenir au moins 8 caractères, une lettre majuscule et un chiffre.'
      );
      return;
    }

    if (password !== confirmPassword) {
      setSubmitted(false);
      setErrorMessage('Les mots de passe ne correspondent pas.');
      return;
    }

    setErrorMessage(null);
    const { error } = await resetPassword(email, password);
    if (error) {
      setSubmitted(false);
      setErrorMessage(error);
      return;
    }
    setSubmitted(true);
  };

  return (
    <article className="w-full max-w-[440px] rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container p-gutter-xl flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Nouveau mot de passe
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Définissez un nouveau mot de passe sécurisé pour votre compte EduGestion.
        </p>
      </header>

      {errorMessage && (
        <div
          role="alert"
          className="rounded border border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container px-gutter-md py-3 flex items-center gap-gutter-sm"
        >
          <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
            error
          </span>
          <span className="font-body text-body-sm">{errorMessage}</span>
        </div>
      )}

      {submitted && (
        <div
          id="reset-success"
          role="status"
          className="rounded border border-light-secondary bg-light-secondary-container text-light-on-secondary-container dark:border-dark-secondary dark:bg-dark-secondary-container dark:text-dark-on-secondary-container px-gutter-md py-3 flex items-start gap-gutter-sm"
        >
          <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">
            check_circle
          </span>
          <div className="flex flex-col gap-1">
            <span className="font-body text-body-sm">
              Mot de passe mis à jour. Vous pouvez maintenant vous connecter.
            </span>
            <Link
              to="/login"
              className="self-start font-label text-label-sm underline hover:opacity-80"
            >
              Aller à la page de connexion
            </Link>
          </div>
        </div>
      )}

      <form id="reset-form" onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            Adresse email du compte
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="prenom.nom@lycee.fr"
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface px-3 py-2.5 font-body text-body-md placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:focus:border-dark-primary dark:focus:ring-dark-primary focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            Nouveau mot de passe
          </span>
          <input
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="8 caractères minimum"
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface px-3 py-2.5 font-body text-body-md placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:focus:border-dark-primary dark:focus:ring-dark-primary focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            Confirmer le mot de passe
          </span>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Répéter le mot de passe"
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface px-3 py-2.5 font-body text-body-md placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:focus:border-dark-primary dark:focus:ring-dark-primary focus:outline-none"
          />
        </label>

        <ul className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-high p-gutter-md flex flex-col gap-gutter-xs text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <li className="flex items-center gap-gutter-xs">
            <span
              className={`material-symbols-outlined text-[16px] ${
                hasMinLength || password.length === 0
                  ? 'text-light-secondary dark:text-dark-secondary'
                  : 'text-light-outline dark:text-dark-outline'
              }`}
              aria-hidden="true"
            >
              {hasMinLength || password.length === 0 ? 'check_circle' : 'radio_button_unchecked'}
            </span>
            <span>Au moins 8 caractères</span>
          </li>
          <li className="flex items-center gap-gutter-xs">
            <span
              className={`material-symbols-outlined text-[16px] ${
                hasUpperAndDigit || password.length === 0
                  ? 'text-light-secondary dark:text-dark-secondary'
                  : 'text-light-outline dark:text-dark-outline'
              }`}
              aria-hidden="true"
            >
              {hasUpperAndDigit || password.length === 0
                ? 'check_circle'
                : 'radio_button_unchecked'}
            </span>
            <span>Une lettre majuscule et un chiffre</span>
          </li>
        </ul>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-opacity duration-120 whitespace-nowrap"
        >
          <span>Réinitialiser le mot de passe</span>
        </button>
      </form>

      <footer className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant text-center">
        <Link
          to="/login"
          className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline focus-visible:outline-none focus-visible:underline"
        >
          Retour à la connexion
        </Link>
      </footer>
    </article>
  );
}
