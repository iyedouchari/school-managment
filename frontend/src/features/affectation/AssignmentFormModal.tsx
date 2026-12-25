import React, { useEffect, useState } from 'react';
import { Button, FormField, INPUT_CLASS, Modal, SELECT_CLASS } from '@/components/shared';
import type { SchoolClass } from '@/features/classe/types';
import type { Teacher } from '@/features/enseignant/types';
import type { Subject } from '@/features/matiere/types';
import type { Assignment, AssignmentRole } from './types';

interface AssignmentFormModalProps {
  open: boolean;
  editing: Assignment | null;
  teachers: Teacher[];
  subjects: Subject[];
  classes: SchoolClass[];
  onClose: () => void;
  onSave: (input: Omit<Assignment, 'id'> & { id?: string }) => void;
}

export function AssignmentFormModal({
  open,
  editing,
  teachers,
  subjects,
  classes,
  onClose,
  onSave,
}: AssignmentFormModalProps) {
  const [teacherName, setTeacherName] = useState(teachers[0]?.fullName ?? '');
  const [subjectName, setSubjectName] = useState(subjects[0]?.name ?? '');
  const [className, setClassName] = useState(classes[0]?.name ?? '');
  const [weeklyHours, setWeeklyHours] = useState('4');
  const [role, setRole] = useState<AssignmentRole>('Intervenant');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTeacherName(editing.teacherName);
      setSubjectName(editing.subjectName);
      setClassName(editing.className);
      setWeeklyHours(String(editing.weeklyHours));
      setRole(editing.role);
    } else {
      setTeacherName(teachers[0]?.fullName ?? '');
      setSubjectName(subjects[0]?.name ?? '');
      setClassName(classes[0]?.name ?? '');
      setWeeklyHours('4');
      setRole('Intervenant');
    }
  }, [open, editing, teachers, subjects, classes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherName || !subjectName || !className) return;
    onSave({
      id: editing?.id,
      teacherName,
      subjectName,
      className,
      weeklyHours: Math.max(1, Number(weeklyHours) || 1),
      role,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      title={editing ? "Modifier l'affectation" : 'Nouvelle affectation'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <FormField label="Enseignant">
          <select
            value={teacherName}
            onChange={(e) => setTeacherName(e.target.value)}
            className={`${SELECT_CLASS} w-full`}
          >
            {teachers.map((t) => (
              <option key={t.id} value={t.fullName}>
                {t.fullName}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Matière">
          <select
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            className={`${SELECT_CLASS} w-full`}
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Classe">
          <select
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            className={`${SELECT_CLASS} w-full`}
          >
            {classes.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Heures / sem.">
            <input
              type="number"
              min={1}
              max={20}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </FormField>
          <FormField label="Rôle">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as AssignmentRole)}
              className={`${SELECT_CLASS} w-full`}
            >
              <option value="Prof. principal">Prof. principal</option>
              <option value="Intervenant">Intervenant</option>
            </select>
          </FormField>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" variant="primary">
            {editing ? 'Enregistrer' : 'Attribuer'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
