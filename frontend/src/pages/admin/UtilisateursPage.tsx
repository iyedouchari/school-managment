import { useMemo, useState } from 'react';
import { Pencil, Trash2, UserPlus } from 'lucide-react';
import {
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  PageHeader,
  SearchBar,
  SELECT_CLASS,
  StatusBadge,
  type DataTableColumn,
} from '@/components/shared';
import { useSchoolData } from '@/context/SchoolDataContext';
import { UserFormModal } from '@/features/utilisateur/UserFormModal';
import type { UserAccount, UserRole } from '@/features/utilisateur/types';

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Administrateur',
  ENSEIGNANT: 'Enseignant',
  ELEVE: 'Élève',
};

export function UtilisateursPage() {
  const { data, saveUser, updateUserStatus, deleteUser } = useSchoolData();
  const users = data.users;

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<UserAccount | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserAccount | null>(null);

  const counts = useMemo(() => {
    const active = users.filter((u) => u.status === 'Actif').length;
    const pending = users.filter((u) => u.status === 'En attente').length;
    const suspended = users.filter((u) => u.status === 'Suspendu').length;
    return {
      total: users.length,
      active,
      pending,
      suspended,
    };
  }, [users]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchText =
        !q || u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchRole = roleFilter === 'all' || u.role === roleFilter;
      return matchText && matchRole;
    });
  }, [users, search, roleFilter]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (user: UserAccount) => {
    setEditing(user);
    setModalOpen(true);
  };

  const columns: DataTableColumn<UserAccount>[] = [
    {
      key: 'fullName',
      header: 'Utilisateur',
      cellClassName: 'font-label text-label-lg whitespace-nowrap',
      render: (user) => user.fullName,
    },
    {
      key: 'email',
      header: 'Email',
      cellClassName:
        'font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant',
      render: (user) => user.email,
    },
    {
      key: 'role',
      header: 'Rôle',
      render: (user) => (
        <StatusBadge tone={user.role === 'ADMIN' ? 'primary' : 'neutral'}>
          {ROLE_LABELS[user.role]}
        </StatusBadge>
      ),
    },
    {
      key: 'status',
      header: 'Statut',
      render: (user) => (
        <StatusBadge
          tone={
            user.status === 'Actif'
              ? 'success'
              : user.status === 'En attente'
                ? 'warning'
                : 'error'
          }
        >
          {user.status}
        </StatusBadge>
      ),
    },
    {
      key: 'lastLogin',
      header: 'Dernière connexion',
      cellClassName:
        'font-mono text-body-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap',
      render: (user) => user.lastLogin,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cellClassName: 'whitespace-nowrap',
      render: (user) => (
        <div className="inline-flex items-center gap-1">
          {user.status === 'En attente' ? (
            <Button
              variant="success"
              size="sm"
              onClick={() => updateUserStatus(user.id, 'Actif')}
            >
              Activer
            </Button>
          ) : null}
          <button
            type="button"
            onClick={() => openEdit(user)}
            aria-label={`Modifier ${user.fullName}`}
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(user)}
            aria-label={`Supprimer ${user.fullName}`}
            className="p-1.5 rounded-lg text-light-error dark:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/40 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Gestion des utilisateurs"
        subtitle="Comptes d'accès, rôles applicatifs et validation des demandes d'inscription."
        actions={
          <Button variant="primary" onClick={openCreate}>
            <UserPlus className="w-4 h-4" />
            <span>Nouvel utilisateur</span>
          </Button>
        }
      />

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <Card className="p-4 flex flex-col justify-between gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total comptes
          </span>
          <p className="font-headline text-headline-lg tabular-nums">{counts.total}</p>
        </Card>
        <Card className="p-4 flex flex-col justify-between gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Comptes actifs
          </span>
          <p className="font-headline text-headline-lg tabular-nums text-light-secondary dark:text-dark-secondary">
            {counts.active}
          </p>
        </Card>
        <Card className="p-4 flex flex-col justify-between gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            En attente
          </span>
          <p className="font-headline text-headline-lg tabular-nums text-light-tertiary dark:text-dark-tertiary">
            {counts.pending}
          </p>
        </Card>
        <Card className="p-4 flex flex-col justify-between gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Suspendus
          </span>
          <p className="font-headline text-headline-lg tabular-nums text-light-error dark:text-dark-error">
            {counts.suspended}
          </p>
        </Card>
      </section>

      <Card className="p-6 flex flex-col gap-4">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Rechercher par nom ou email…"
          ariaLabel="Rechercher un utilisateur"
          filters={
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
              aria-label="Filtrer par rôle"
              className={SELECT_CLASS}
            >
              <option value="all">Tous les rôles</option>
              <option value="ADMIN">Administrateur</option>
              <option value="ENSEIGNANT">Enseignant</option>
              <option value="ELEVE">Élève</option>
            </select>
          }
        />

        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(user) => user.id}
          emptyMessage="Aucun compte utilisateur ne correspond à votre recherche."
          emptyActionLabel="Réinitialiser les filtres"
          onEmptyAction={() => {
            setSearch('');
            setRoleFilter('all');
          }}
        />
      </Card>

      <UserFormModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
        onSave={saveUser}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer ce compte ?"
        description={`Le compte de ${deleteTarget?.fullName ?? ''} sera retiré de la liste.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteUser(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </>
  );
}
