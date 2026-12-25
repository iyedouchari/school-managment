import React, { useEffect, useState } from 'react';
import { Button, FormField, INPUT_CLASS, Modal, SELECT_CLASS } from '@/components/shared';
import type { Teacher, TeacherStatus } from './types';

interface TeacherFormModalProps {
  open: boolean;
  editing: Teacher | null;
  teacherCount: number;
  onClose: () => void;
  onSave: (input: Omit<Teacher, 'id'> & { id?: string }) => void;
}

export function TeacherFormModal({
  open,
  editing,
  teacherCount,
  onClose,
  onSave,
}: TeacherFormModalProps) {
  const [code, setCode] = useState('');
  const [fullName, setFullName] = useState('');
  const [specialty, setSpecialty] = useState('Mathématiques');
  const [weeklyHours, setWeeklyHours] = useState('16');
  const [status, setStatus] = useState<TeacherStatus>('Titulaire');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setCode(editing.code);
      setFullName(editing.fullName);
      setSpecialty(editing.specialty);
      setWeeklyHours(String(editing.weeklyHours));
      setStatus(editing.status);
    } else {
      setCode(`ENS-0${55 + teacherCount}`);
      setFullName('');
      setSpecialty('Mathématiques');
      setWeeklyHours('16');
      setStatus('Titulaire');
    }
  }, [open, editing, teacherCount]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !code.trim()) return;
    onSave({
      id: editing?.id,
      code: code.trim(),
      fullName: fullName.trim(),
      specialty: specialty.trim(),
      weeklyHours: Math.max(1, Number(weeklyHours) || 12),
      status,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      title={editing ? "Modifier l'enseignant" : 'Nouvel enseignant'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Code">
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </FormField>
          <FormField label="Volume hebdo (h)">
            <input
              type="number"
              min={1}
              max={40}
              required
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </FormField>
        </div>
        <FormField label="Nom complet">
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ex. Antoine Mercier"
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="Spécialité">
          <input
            type="text"
            required
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="Ex. Mathématiques"
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="Statut">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as TeacherStatus)}
            className={`${SELECT_CLASS} w-full`}
          >
            <option value="Titulaire">Titulaire</option>
            <option value="Contractuel">Contractuel</option>
          </select>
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
