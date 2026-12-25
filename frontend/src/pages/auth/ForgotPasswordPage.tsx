import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '@/features/auth/authService';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    await authService.forgotPassword(email.trim()).catch(() => undefined);
    setSubmitted(true);
  };

  return (
    <article className="w-full max-w-[440px] rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container p-gutter-xl flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Mot de passe oublié
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Saisissez votre adresse email académique pour recevoir un lien de réinitialisation.
        </p>
      </header>

      {submitted && (
        <div
          id="forgot-success"
          role="status"
          className="rounded border border-light-secondary bg-light-secondary-container text-light-on-secondary-container dark:border-dark-secondary dark:bg-dark-secondary-container dark:text-dark-on-secondary-container px-gutter-md py-3 flex items-start gap-gutter-sm"
        >
          <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">
            check_circle
          </span>
          <div className="flex flex-col gap-1">
            <span className="font-body text-body-sm">
              Si un compte existe pour cette adresse, un lien de réinitialisation vient d&apos;être
              envoyé.
            </span>
            <Link
              to="/reset-password"
              className="self-start font-label text-label-sm underline hover:opacity-80"
            >
              Ouvrir le lien de réinitialisation
            </Link>
          </div>
        </div>
      )}

      <form id="forgot-form" onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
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
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="prenom.nom@lycee.fr"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface pl-10 pr-3 py-2.5 font-body text-body-md placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:focus:border-dark-primary dark:focus:ring-dark-primary focus:outline-none"
            />
          </div>
        </label>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-opacity duration-120 whitespace-nowrap"
        >
          <span>Envoyer le lien de réinitialisation</span>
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
