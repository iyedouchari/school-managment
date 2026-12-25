import React, { useEffect, useState } from 'react';
import { Button, FormField, INPUT_CLASS, Modal, SELECT_CLASS } from '@/components/shared';
import type { Room, RoomStatus } from './types';

interface RoomFormModalProps {
  open: boolean;
  editing: Room | null;
  onClose: () => void;
  onSave: (input: Omit<Room, 'id'> & { id?: string }) => void;
}

export function RoomFormModal({ open, editing, onClose, onSave }: RoomFormModalProps) {
  const [code, setCode] = useState('');
  const [building, setBuilding] = useState('');
  const [type, setType] = useState('Salle de cours');
  const [capacity, setCapacity] = useState('32');
  const [unitLabel, setUnitLabel] = useState<'places' | 'postes'>('places');
  const [status, setStatus] = useState<RoomStatus>('Disponible');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setCode(editing.code);
      setBuilding(editing.building);
      setType(editing.type);
      setCapacity(String(editing.capacity));
      setUnitLabel(editing.unitLabel);
      setStatus(editing.status);
    } else {
      setCode('A-205');
      setBuilding('Bâtiment A (2e étage)');
      setType('Salle de cours');
      setCapacity('32');
      setUnitLabel('places');
      setStatus('Disponible');
    }
  }, [open, editing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !building.trim()) return;
    onSave({
      id: editing?.id,
      code: code.trim().toUpperCase(),
      building: building.trim(),
      type: type.trim() || 'Salle de cours',
      capacity: Math.max(1, Number(capacity) || 30),
      unitLabel,
      status,
    });
    onClose();
  };

  return (
    <Modal open={open} title={editing ? 'Modifier la salle' : 'Ajouter une salle'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Code salle">
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </FormField>
          <FormField label="Disponibilité">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as RoomStatus)}
              className={`${SELECT_CLASS} w-full`}
            >
              <option value="Disponible">Disponible</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Indisponible">Indisponible</option>
            </select>
          </FormField>
        </div>
        <FormField label="Bâtiment / Emplacement">
          <input
            type="text"
            required
            value={building}
            onChange={(e) => setBuilding(e.target.value)}
            placeholder="Ex. Bâtiment A (2e étage)"
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="Type de salle">
          <input
            type="text"
            required
            value={type}
            onChange={(e) => setType(e.target.value)}
            placeholder="Ex. Laboratoire Physique-Chimie"
            className={INPUT_CLASS}
          />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Capacité">
            <input
              type="number"
              min={1}
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </FormField>
          <FormField label="Unité">
            <select
              value={unitLabel}
              onChange={(e) => setUnitLabel(e.target.value as 'places' | 'postes')}
              className={`${SELECT_CLASS} w-full`}
            >
              <option value="places">places</option>
              <option value="postes">postes</option>
            </select>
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
