import React, { useEffect, useState } from 'react';
import { Button, FormField, INPUT_CLASS, Modal, SELECT_CLASS } from '@/components/shared';
import type { Level } from '@/features/niveau/types';
import type { ActiveStatus, Track } from './types';

interface TrackFormModalProps {
  open: boolean;
  editing: Track | null;
  levels: Level[];
  onClose: () => void;
  onSave: (input: Omit<Track, 'id'> & { id?: string }) => void;
}

export function TrackFormModal({
  open,
  editing,
  levels,
  onClose,
  onSave,
}: TrackFormModalProps) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [selectedLevels, setSelectedLevels] = useState<string[]>(['Première', 'Terminale']);
  const [classCount, setClassCount] = useState('4');
  const [status, setStatus] = useState<ActiveStatus>('Active');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setCode(editing.code);
      setName(editing.name);
      setSelectedLevels(editing.levels);
      setClassCount(String(editing.classCount));
      setStatus(editing.status);
    } else {
      setCode('FIL-TECH');
      setName('');
      setSelectedLevels(levels.slice(1).map((l) => l.name));
      setClassCount('2');
      setStatus('Active');
    }
  }, [open, editing, levels]);

  const toggleLevel = (lvlName: string) => {
    setSelectedLevels((prev) =>
      prev.includes(lvlName) ? prev.filter((l) => l !== lvlName) : [...prev, lvlName]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    onSave({
      id: editing?.id,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      levels: selectedLevels.length > 0 ? selectedLevels : ['Seconde'],
      classCount: Math.max(0, Number(classCount) || 0),
      status,
    });
    onClose();
  };

  return (
    <Modal open={open} title={editing ? 'Modifier la filière' : 'Nouvelle filière'} onClose={onClose}>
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
          <FormField label="Nombre de classes">
            <input
              type="number"
              min={0}
              value={classCount}
              onChange={(e) => setClassCount(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </FormField>
        </div>
        <FormField label="Intitulé de la filière">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Technologique (STI2D)"
            className={INPUT_CLASS}
          />
        </FormField>
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Niveaux concernés</span>
          <div className="flex flex-wrap gap-2">
            {levels.map((lvl) => {
              const checked = selectedLevels.includes(lvl.name);
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => toggleLevel(lvl.name)}
                  className={`px-3 py-1.5 rounded-lg border font-body text-body-sm cursor-pointer transition-colors ${
                    checked
                      ? 'border-light-primary bg-light-primary/10 text-light-primary dark:border-dark-primary dark:bg-dark-primary/15 dark:text-dark-primary font-semibold'
                      : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {lvl.name}
                </button>
              );
            })}
          </div>
        </div>
        <FormField label="Statut">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ActiveStatus)}
            className={`${SELECT_CLASS} w-full`}
          >
            <option value="Active">Active</option>
            <option value="Archivée">Archivée</option>
          </select>
        </FormField>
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
