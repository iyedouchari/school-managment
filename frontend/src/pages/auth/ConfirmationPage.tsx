import { Link } from 'react-router-dom';

export function ConfirmationPage() {
  return (
    <article className="w-full max-w-[460px] rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container p-gutter-xl flex flex-col items-center text-center gap-gutter-lg">
      <div className="w-14 h-14 rounded-full bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center">
        <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
          mark_email_read
        </span>
      </div>

      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Demande enregistrée
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Votre demande de création de compte a bien été transmise à la scolarité du Lycée.
        </p>
      </header>

      <div className="w-full rounded border border-light-outline-variant bg-light-surface-container-low dark:border-dark-outline-variant dark:bg-dark-surface-container-high p-gutter-md flex flex-col gap-gutter-sm text-left">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Statut actuel
          </span>
          <span
            role="status"
            className="inline-flex items-center px-2.5 py-1 rounded-full bg-light-tertiary-container text-light-on-tertiary-container dark:bg-dark-tertiary-container dark:text-dark-on-tertiary-container font-label text-label-sm whitespace-nowrap shrink-0"
          >
            En attente de validation
          </span>
        </div>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Un administrateur doit valider votre dossier avant que vous puissiez vous connecter.
        </p>
      </div>

      <div className="w-full flex flex-col gap-gutter-sm">
        <Link
          to="/login"
          className="w-full inline-flex items-center justify-center px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-opacity duration-120 whitespace-nowrap"
        >
          <span>Retour à la page de connexion</span>
        </Link>
      </div>
    </article>
  );
}
