import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import type { AuthRole } from '@/features/auth/types';

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Exclude<AuthRole, 'ADMIN'>>('ELEVE');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!lastName.trim() || !firstName.trim() || !email.trim()) {
      setErrorMessage('Veuillez renseigner votre nom, prénom et adresse email.');
      return;
    }

    if (!email.includes('@')) {
      setErrorMessage('Veuillez saisir une adresse email valide.');
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Les mots de passe ne correspondent pas.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);
    const { error } = await register({
      lastName: lastName.trim(),
      firstName: firstName.trim(),
      email: email.trim(),
      role,
      password,
    });
    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error);
      return;
    }
    navigate('/confirmation');
  };

  return (
    <article className="w-full max-w-[480px] rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container p-gutter-xl flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Demande de création de compte
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Remplissez vos informations personnelles. Votre demande sera validée par la direction de
          l&apos;établissement.
        </p>
      </header>

      {errorMessage && (
        <div
          id="register-error"
          role="alert"
          className="rounded border border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container px-gutter-md py-3 flex items-center gap-gutter-sm"
        >
          <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
            error
          </span>
          <span id="register-error-text" className="font-body text-body-sm">
            {errorMessage}
          </span>
        </div>
      )}

      <form id="register-form" onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Nom
            </span>
            <input
              id="nom"
              type="text"
              required
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              placeholder="Ex. Laurent"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface px-3 py-2.5 font-body text-body-md placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:focus:border-dark-primary dark:focus:ring-dark-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Prénom
            </span>
            <input
              id="prenom"
              type="text"
              required
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              placeholder="Ex. Camille"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface px-3 py-2.5 font-body text-body-md placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:focus:border-dark-primary dark:focus:ring-dark-primary focus:outline-none"
            />
          </label>
        </div>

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
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="camille.laurent@lycee.fr"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface pl-10 pr-3 py-2.5 font-body text-body-md placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:focus:border-dark-primary dark:focus:ring-dark-primary focus:outline-none"
            />
          </div>
        </label>

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="role"
            className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
          >
            Profil demandé
          </label>
          <select
            id="role"
            value={role}
            onChange={(event) => setRole(event.target.value as Exclude<AuthRole, 'ADMIN'>)}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface px-3 py-2.5 font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:focus:border-dark-primary dark:focus:ring-dark-primary focus:outline-none"
          >
            <option value="ELEVE">Élève</option>
            <option value="ENSEIGNANT">Enseignant</option>
          </select>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Les droits administrateur sont attribués exclusivement par la direction.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Mot de passe
            </span>
            <input
              id="pwd1"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="8 caractères min."
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface px-3 py-2.5 font-body text-body-md placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:focus:border-dark-primary dark:focus:ring-dark-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Confirmation
            </span>
            <input
              id="pwd2"
              type="password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Répéter le mot de passe"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface px-3 py-2.5 font-body text-body-md placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:focus:border-dark-primary dark:focus:ring-dark-primary focus:outline-none"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-gutter-xs inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-95 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-opacity duration-120"
        >
          <span>
            {isSubmitting ? 'Envoi en cours…' : 'Envoyer la demande de création de compte'}
          </span>
        </button>
      </form>

      <footer className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant text-center">
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Vous avez déjà un compte ?{' '}
          <Link
            to="/login"
            className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline focus-visible:outline-none focus-visible:underline"
          >
            Se connecter
          </Link>
        </p>
      </footer>
    </article>
  );
}
