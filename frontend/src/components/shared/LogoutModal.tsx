import { useEffect } from 'react';
import { Button, Modal } from './ui';

export interface LogoutModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function LogoutModal({ open, onCancel, onConfirm }: LogoutModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  return (
    <Modal open={open} title="Confirmer la déconnexion" onClose={onCancel} maxWidthClass="max-w-md">
      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Souhaitez-vous vraiment fermer votre session EduGestion ?
      </p>
      <div className="flex items-center justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel}>
          Annuler
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          Se déconnecter
        </Button>
      </div>
    </Modal>
  );
}
