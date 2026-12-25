import React, { useEffect, useState } from 'react';
import { Button, FormField, INPUT_CLASS, Modal, SELECT_CLASS } from '@/components/shared';
import type { Level, LevelStatus } from './types';

interface LevelFormModalProps {
  open: boolean;
  editing: Level | null;
  levelCount: number;
  onClose: () => void;
  onSave: (input: Omit<Level, 'id'> & { id?: string }) => void;
}

export function LevelFormModal({
  open,
  editing,
  levelCount,
  onClose,
  onSave,
}: LevelFormModalProps) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [classCount, setClassCount] = useState('4');
  const [studentCount, setStudentCount] = useState('120');
  const [status, setStatus] = useState<LevelStatus>('Actif');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setCode(editing.code);
      setName(editing.name);
      setDescription(editing.description);
      setClassCount(String(editing.classCount));
      setStudentCount(String(editing.studentCount));
      setStatus(editing.status);
    } else {
      setCode(`NIV-0${levelCount + 1}`);
      setName('');
      setDescription('');
      setClassCount('4');
      setStudentCount('120');
      setStatus('Actif');
    }
  }, [open, editing, levelCount]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    onSave({
      id: editing?.id,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      description: description.trim() || "Cycle d'enseignement",
      classCount: Math.max(0, Number(classCount) || 0),
      studentCount: Math.max(0, Number(studentCount) || 0),
      status,
    });
    onClose();
  };

  return (
    <Modal open={open} title={editing ? 'Modifier le niveau' : 'Nouveau niveau'} onClose={onClose}>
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
          <FormField label="Statut">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as LevelStatus)}
              className={`${SELECT_CLASS} w-full`}
            >
              <option value="Actif">Actif</option>
              <option value="Inactif">Inactif</option>
            </select>
          </FormField>
        </div>
        <FormField label="Nom du niveau">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. CPGE 1ère année"
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="Description du cycle">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex. Cycle préparatoire"
            className={INPUT_CLASS}
          />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Classes">
            <input
              type="number"
              min={0}
              value={classCount}
              onChange={(e) => setClassCount(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </FormField>
          <FormField label="Élèves">
            <input
              type="number"
              min={0}
              value={studentCount}
              onChange={(e) => setStudentCount(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </FormField>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" variant="primary">
            {editing ? 'Enregistrer' : 'Créer'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
