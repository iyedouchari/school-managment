import React, { useEffect, useState } from 'react';
import { Button, FormField, INPUT_CLASS, Modal } from '@/components/shared';
import type { Subject } from './types';

interface SubjectFormModalProps {
  open: boolean;
  editing: Subject | null;
  onClose: () => void;
  onSave: (input: Omit<Subject, 'id'> & { id?: string }) => void;
}

export function SubjectFormModal({ open, editing, onClose, onSave }: SubjectFormModalProps) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [coefficient, setCoefficient] = useState('3');
  const [weeklyHours, setWeeklyHours] = useState('3');
  const [teacherCount, setTeacherCount] = useState('3');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setCode(editing.code);
      setName(editing.name);
      setCoefficient(String(editing.coefficient));
      setWeeklyHours(String(editing.weeklyHours));
      setTeacherCount(String(editing.teacherCount));
    } else {
      setCode('MAT-PHIL');
      setName('');
      setCoefficient('3');
      setWeeklyHours('3');
      setTeacherCount('2');
    }
  }, [open, editing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    onSave({
      id: editing?.id,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      coefficient: Math.max(1, Number(coefficient) || 1),
      weeklyHours: Math.max(1, Number(weeklyHours) || 1),
      teacherCount: Math.max(0, Number(teacherCount) || 0),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      title={editing ? 'Modifier la matière' : 'Ajouter une matière'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <FormField label="Code">
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </FormField>
        <FormField label="Intitulé de la matière">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Philosophie"
            className={INPUT_CLASS}
          />
        </FormField>
        <div className="grid grid-cols-3 gap-3">
          <FormField label="Coefficient">
            <input
              type="number"
              min={1}
              max={20}
              value={coefficient}
              onChange={(e) => setCoefficient(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </FormField>
          <FormField label="Heures/sem.">
            <input
              type="number"
              min={1}
              max={20}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </FormField>
          <FormField label="Enseignants">
            <input
              type="number"
              min={0}
              value={teacherCount}
              onChange={(e) => setTeacherCount(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </FormField>
        </div>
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
