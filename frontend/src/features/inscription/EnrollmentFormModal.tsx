import React, { useEffect, useState } from 'react';
import { Button, FormField, INPUT_CLASS, Modal, SELECT_CLASS } from '@/components/shared';
import type { SchoolClass } from '@/features/classe/types';

interface EnrollmentFormModalProps {
  open: boolean;
  classes: SchoolClass[];
  onClose: () => void;
  onCreate: (input: {
    studentName: string;
    requestedClass: string;
    birthDate: string;
    guardianContact: string;
    notes: string;
  }) => void;
}

export function EnrollmentFormModal({
  open,
  classes,
  onClose,
  onCreate,
}: EnrollmentFormModalProps) {
  const [studentName, setStudentName] = useState('');
  const [requestedClass, setRequestedClass] = useState(classes[0]?.name ?? 'Seconde G2');
  const [birthDate, setBirthDate] = useState('10/04/2011');
  const [guardianContact, setGuardianContact] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    setStudentName('');
    setRequestedClass(classes[0]?.name ?? 'Seconde G2');
    setBirthDate('10/04/2011');
    setGuardianContact('');
    setNotes('');
  }, [open, classes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) return;
    onCreate({
      studentName: studentName.trim(),
      requestedClass,
      birthDate: birthDate.trim() || '—',
      guardianContact: guardianContact.trim(),
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <Modal open={open} title="Nouvelle inscription" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <FormField label="Nom & Prénom de l'élève">
          <input
            type="text"
            required
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Ex. Adam Benali"
            className={INPUT_CLASS}
          />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Classe demandée">
            <select
              value={requestedClass}
              onChange={(e) => setRequestedClass(e.target.value)}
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
        <FormField label="Contact responsable légal">
          <input
            type="text"
            value={guardianContact}
            onChange={(e) => setGuardianContact(e.target.value)}
            placeholder="06 00 00 00 00"
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="Notes (optionnel)">
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Pièces justificatives, remarques…"
            className={INPUT_CLASS}
          />
        </FormField>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" variant="primary">
            Déposer le dossier
          </Button>
        </div>
      </form>
    </Modal>
  );
}
