import React, { useEffect, useState } from 'react';
import { Button, FormField, INPUT_CLASS, Modal, SELECT_CLASS } from '@/components/shared';
import type { SchoolClass } from '@/features/classe/types';
import type { Student, StudentStatus } from './types';

interface StudentFormModalProps {
  open: boolean;
  editing: Student | null;
  studentCount: number;
  classes: SchoolClass[];
  onClose: () => void;
  onSave: (input: Omit<Student, 'id'> & { id?: string }) => void;
}

export function StudentFormModal({
  open,
  editing,
  studentCount,
  classes,
  onClose,
  onSave,
}: StudentFormModalProps) {
  const [matricule, setMatricule] = useState('');
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState(classes[0]?.name ?? 'Terminale S2');
  const [birthDate, setBirthDate] = useState('');
  const [status, setStatus] = useState<StudentStatus>('Inscrit');
  const [email, setEmail] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setMatricule(editing.matricule);
      setFullName(editing.fullName);
      setClassName(editing.className);
      setBirthDate(editing.birthDate);
      setStatus(editing.status);
      setEmail(editing.email ?? '');
      setGuardianPhone(editing.guardianPhone ?? '');
    } else {
      const nextNum = 300 + studentCount;
      setMatricule(`EL-2026-0${nextNum}`);
      setFullName('');
      setClassName(classes[0]?.name ?? 'Terminale S2');
      setBirthDate('15/06/2010');
      setStatus('Inscrit');
      setEmail('');
      setGuardianPhone('');
    }
  }, [open, editing, studentCount, classes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !matricule.trim()) return;
    const matchedClass = classes.find((c) => c.name === className);
    const level =
      matchedClass?.level ??
      (className.startsWith('Terminale')
        ? 'Terminale'
        : className.startsWith('Première')
          ? 'Première'
          : 'Seconde');

    onSave({
      id: editing?.id,
      matricule: matricule.trim(),
      fullName: fullName.trim(),
      className,
      level,
      birthDate: birthDate.trim() || '—',
      status,
      email: email.trim() || undefined,
      guardianPhone: guardianPhone.trim() || undefined,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      title={editing ? 'Modifier la fiche élève' : 'Ajouter un élève'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <FormField label="Matricule">
          <input
            type="text"
            required
            value={matricule}
            onChange={(e) => setMatricule(e.target.value)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </FormField>
        <FormField label="Nom & Prénom">
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ex. Lina Meziane"
            className={INPUT_CLASS}
          />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Classe">
            <select
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className={`${SELECT_CLASS} w-full`}
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.name}>
                  {cls.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Date de naissance">
            <input
              type="text"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              placeholder="JJ/MM/AAAA"
              className={INPUT_CLASS}
            />
          </FormField>
        </div>
        <FormField label="Statut">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StudentStatus)}
            className={`${SELECT_CLASS} w-full`}
          >
            <option value="Inscrit">Inscrit</option>
            <option value="Dossier incomplet">Dossier incomplet</option>
            <option value="Transféré">Transféré</option>
          </select>
        </FormField>
        <FormField label="Email (optionnel)">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="prenom.nom@eleve.lycee.fr"
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="Téléphone responsable (optionnel)">
          <input
            type="text"
            value={guardianPhone}
            onChange={(e) => setGuardianPhone(e.target.value)}
            placeholder="06 00 00 00 00"
            className={INPUT_CLASS}
          />
        </FormField>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" variant="primary">
            {editing ? 'Enregistrer' : 'Ajouter'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
