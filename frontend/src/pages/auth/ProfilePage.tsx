import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, FormField, INPUT_CLASS, PageHeader } from '@/components/shared';
import { useAuth } from '@/context/AuthContext';
import { ROLE_CONFIGS, SCHOOL_NAME } from '@/routes/routeConfig';

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, navRole, changePassword, logout } = useAuth();
  const cfg = ROLE_CONFIGS[navRole];
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSuccess, setPwdSuccess] = useState<string | null>(null);
  const [isUpdatingPwd, setIsUpdatingPwd] = useState(false);

  const hasMinLength = newPassword.length >= 8;
  const hasUpperAndDigit = /[A-Z]/.test(newPassword) && /\d/.test(newPassword);

  const handleChangePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPwdSuccess(null);

    if (!currentPassword.trim()) {
      setPwdError('Veuillez saisir votre mot de passe actuel.');
      return;
    }

    if (!hasMinLength || !hasUpperAndDigit) {
      setPwdError(
        'Le nouveau mot de passe doit contenir au moins 8 caractères, une lettre majuscule et un chiffre.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdError('Les nouveaux mots de passe ne correspondent pas.');
      return;
    }

    setPwdError(null);
    setIsUpdatingPwd(true);
    const { error } = await changePassword(currentPassword, newPassword);
    setIsUpdatingPwd(false);

    if (error) {
      setPwdError(error);
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPwdSuccess('Votre mot de passe a été modifié avec succès.');
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <PageHeader
        title="Mon profil"
        subtitle={`${SCHOOL_NAME} · ${cfg.section}`}
        actions={
          navRole === 'admin' ? (
            <Button variant="secondary" onClick={() => navigate('/admin/dashboard')}>
              Retour au tableau de bord
            </Button>
          ) : undefined
        }
      />

      <Card className="p-6 flex flex-col gap-6">
        <div className="flex items-center gap-4 pb-5 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="w-14 h-14 rounded-full bg-light-primary-container text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-title text-title-lg shrink-0">
            {initials || cfg.initials}
          </div>
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {user.firstName} {user.lastName}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {user.roleLabel} · {cfg.badge}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
              Adresse e-mail
            </dt>
            <dd className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface break-all">
              {user.email}
            </dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
              Établissement
            </dt>
            <dd className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {SCHOOL_NAME}
            </dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
              Rôle actif
            </dt>
            <dd className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {cfg.label}
            </dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
              Statut du compte
            </dt>
            <dd className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {user.status === 'ACTIVE' ? 'Actif' : 'En attente de validation'}
            </dd>
          </div>
        </dl>

        <div className="pt-5 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-end gap-3">
          <Button
            variant="danger"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Se déconnecter
          </Button>
        </div>
      </Card>

      <Card className="p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Sécurité — Changer le mot de passe
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Mettez à jour votre mot de passe de connexion à EduGestion.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
          >
            {showPasswords ? 'Masquer les mots de passe' : 'Afficher les mots de passe'}
          </button>
        </div>

        {pwdError && (
          <div
            role="alert"
            className="rounded border border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container px-4 py-3 flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              error
            </span>
            <span className="font-body text-body-sm">{pwdError}</span>
          </div>
        )}

        {pwdSuccess && (
          <div
            role="status"
            className="rounded border border-light-secondary bg-light-secondary-container text-light-on-secondary-container dark:border-dark-secondary dark:bg-dark-secondary-container dark:text-dark-on-secondary-container px-4 py-3 flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-body-sm">{pwdSuccess}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="flex flex-col gap-4" noValidate>
          <FormField label="Mot de passe actuel">
            <input
              type={showPasswords ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Saisissez votre mot de passe actuel"
              className={INPUT_CLASS}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Nouveau mot de passe">
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="8 caractères minimum"
                className={INPUT_CLASS}
              />
            </FormField>
            <FormField label="Confirmer le nouveau mot de passe">
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Répéter le mot de passe"
                className={INPUT_CLASS}
              />
            </FormField>
          </div>

          <ul className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-high p-3 flex flex-wrap gap-x-6 gap-y-1 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <li className="flex items-center gap-1.5">
              <span
                className={`material-symbols-outlined text-[16px] ${
                  hasMinLength || newPassword.length === 0
                    ? 'text-light-secondary dark:text-dark-secondary'
                    : 'text-light-outline dark:text-dark-outline'
                }`}
                aria-hidden="true"
              >
                {hasMinLength || newPassword.length === 0
                  ? 'check_circle'
                  : 'radio_button_unchecked'}
              </span>
              <span>Au moins 8 caractères</span>
            </li>
            <li className="flex items-center gap-1.5">
              <span
                className={`material-symbols-outlined text-[16px] ${
                  hasUpperAndDigit || newPassword.length === 0
                    ? 'text-light-secondary dark:text-dark-secondary'
                    : 'text-light-outline dark:text-dark-outline'
                }`}
                aria-hidden="true"
              >
                {hasUpperAndDigit || newPassword.length === 0
                  ? 'check_circle'
                  : 'radio_button_unchecked'}
              </span>
              <span>Une lettre majuscule et un chiffre</span>
            </li>
          </ul>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" disabled={isUpdatingPwd}>
              {isUpdatingPwd ? 'Mise à jour…' : 'Mettre à jour le mot de passe'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
