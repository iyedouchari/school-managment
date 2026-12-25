import React, { useEffect, useState } from 'react';
import { Button, FormField, INPUT_CLASS, Modal, SELECT_CLASS } from '@/components/shared';
import type { UserAccount, UserRole, UserStatus } from './types';

interface UserFormModalProps {
  open: boolean;
  editing: UserAccount | null;
  onClose: () => void;
  onSave: (input: Omit<UserAccount, 'id' | 'lastLogin'> & { id?: string }) => void;
}

export function UserFormModal({ open, editing, onClose, onSave }: UserFormModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('ENSEIGNANT');
  const [status, setStatus] = useState<UserStatus>('Actif');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setFullName(editing.fullName);
      setEmail(editing.email);
      setRole(editing.role);
      setStatus(editing.status);
    } else {
      setFullName('');
      setEmail('');
      setRole('ENSEIGNANT');
      setStatus('Actif');
    }
  }, [open, editing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    onSave({
      id: editing?.id,
      fullName: fullName.trim(),
      email: email.trim(),
      role,
      status,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      title={editing ? 'Modifier le compte' : 'Créer un compte utilisateur'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <FormField label="Nom complet">
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ex. Nadia Benali"
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="Email institutionnel">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="prenom.nom@lycee.fr"
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="Rôle">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className={`${SELECT_CLASS} w-full`}
          >
            <option value="ADMIN">Administrateur</option>
            <option value="ENSEIGNANT">Enseignant</option>
            <option value="ELEVE">Élève</option>
          </select>
        </FormField>
        <FormField label="Statut">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as UserStatus)}
            className={`${SELECT_CLASS} w-full`}
          >
            <option value="Actif">Actif</option>
            <option value="En attente">En attente</option>
            <option value="Suspendu">Suspendu</option>
          </select>
        </FormField>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" variant="primary">
            {editing ? 'Enregistrer' : 'Créer le compte'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
