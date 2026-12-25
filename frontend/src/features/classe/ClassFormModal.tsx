import React, { useEffect, useState } from 'react';
import { Button, FormField, INPUT_CLASS, Modal, SELECT_CLASS } from '@/components/shared';
import type { Teacher } from '@/features/enseignant/types';
import type { Track } from '@/features/filiere/types';
import type { Level } from '@/features/niveau/types';
import type { SchoolClass } from './types';

interface ClassFormModalProps {
  open: boolean;
  editing: SchoolClass | null;
  levels: Level[];
  tracks: Track[];
  teachers: Teacher[];
  onClose: () => void;
  onSave: (input: Omit<SchoolClass, 'id'> & { id?: string }) => void;
}

export function ClassFormModal({
  open,
  editing,
  levels,
  tracks,
  teachers,
  onClose,
  onSave,
}: ClassFormModalProps) {
  const [name, setName] = useState('');
  const [level, setLevel] = useState(levels[0]?.name ?? 'Seconde');
  const [track, setTrack] = useState(tracks[0]?.name ?? 'Tronc commun Général');
  const [enrolled, setEnrolled] = useState('28');
  const [capacity, setCapacity] = useState('32');
  const [homeroomTeacher, setHomeroomTeacher] = useState(teachers[0]?.fullName ?? 'Pierre Bernard');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setName(editing.name);
      setLevel(editing.level);
      setTrack(editing.track);
      setEnrolled(String(editing.enrolled));
      setCapacity(String(editing.capacity));
      setHomeroomTeacher(editing.homeroomTeacher);
    } else {
      setName('');
      setLevel(levels[0]?.name ?? 'Seconde');
      setTrack(tracks[0]?.name ?? 'Tronc commun Général');
      setEnrolled('28');
      setCapacity('32');
      setHomeroomTeacher(teachers[0]?.fullName ?? 'Pierre Bernard');
    }
  }, [open, editing, levels, tracks, teachers]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: editing?.id,
      name: name.trim(),
      level,
      track,
      enrolled: Math.max(0, Number(enrolled) || 0),
      capacity: Math.max(1, Number(capacity) || 32),
      homeroomTeacher,
    });
    onClose();
  };

  return (
    <Modal open={open} title={editing ? 'Modifier la classe' : 'Créer une classe'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <FormField label="Nom de la classe">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Terminale S1"
            className={INPUT_CLASS}
          />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Niveau">
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className={`${SELECT_CLASS} w-full`}
            >
              {levels.map((l) => (
                <option key={l.id} value={l.name}>
                  {l.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Filière">
            <select
              value={track}
              onChange={(e) => setTrack(e.target.value)}
              className={`${SELECT_CLASS} w-full`}
            >
              {tracks.map((t) => (
                <option key={t.id} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
          </FormField>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Effectif actuel">
            <input
              type="number"
              min={0}
              value={enrolled}
              onChange={(e) => setEnrolled(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </FormField>
          <FormField label="Capacité max">
            <input
              type="number"
              min={1}
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </FormField>
        </div>
        <FormField label="Professeur principal">
          <select
            value={homeroomTeacher}
            onChange={(e) => setHomeroomTeacher(e.target.value)}
            className={`${SELECT_CLASS} w-full`}
          >
            {teachers.map((t) => (
              <option key={t.id} value={t.fullName}>
                {t.fullName}
              </option>
            ))}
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
