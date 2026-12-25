import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Trash2 } from 'lucide-react';
import { DAYS_OF_WEEK, TIME_SLOTS } from '@/api/seedData';
import { shortenTeacherName } from '@/api/storage';
import { Button, FormField, Modal, SELECT_CLASS } from '@/components/shared';
import type { Teacher } from '@/features/enseignant/types';
import type { Subject } from '@/features/matiere/types';
import type { Room } from '@/features/salle/types';
import type { DayOfWeek, TimeSlot, TimetableSession } from './types';

interface TimetableSessionModalProps {
  open: boolean;
  editing: TimetableSession | null;
  presetDay: DayOfWeek;
  presetSlot: TimeSlot;
  selectedClass: string;
  sessions: TimetableSession[];
  subjects: Subject[];
  teachers: Teacher[];
  rooms: Room[];
  onClose: () => void;
  onSave: (input: Omit<TimetableSession, 'id'> & { id?: string }) => void;
  onDelete: (id: string) => void;
}

export function TimetableSessionModal({
  open,
  editing,
  presetDay,
  presetSlot,
  selectedClass,
  sessions,
  subjects,
  teachers,
  rooms,
  onClose,
  onSave,
  onDelete,
}: TimetableSessionModalProps) {
  const [day, setDay] = useState<DayOfWeek>(presetDay);
  const [slot, setSlot] = useState<TimeSlot>(presetSlot);
  const [subjectName, setSubjectName] = useState(subjects[0]?.name ?? 'Mathématiques');
  const [teacherFull, setTeacherFull] = useState(teachers[0]?.fullName ?? 'Pierre Bernard');
  const [roomCode, setRoomCode] = useState(rooms[0]?.code ?? 'A-104');
  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setDay(editing.day);
      setSlot(editing.slot);
      setSubjectName(editing.subjectName);
      setTeacherFull(editing.teacherFull);
      setRoomCode(editing.roomCode);
      setHighlighted(Boolean(editing.highlighted));
    } else {
      setDay(presetDay);
      setSlot(presetSlot);
      setSubjectName(subjects[0]?.name ?? 'Mathématiques');
      setTeacherFull(teachers[0]?.fullName ?? 'Pierre Bernard');
      setRoomCode(rooms[0]?.code ?? 'A-104');
      setHighlighted(false);
    }
  }, [open, editing, presetDay, presetSlot, subjects, teachers, rooms]);

  const conflictMessage = useMemo(() => {
    if (!open) return null;
    const roomConflict = sessions.find(
      (s) => s.id !== editing?.id && s.day === day && s.slot === slot && s.roomCode === roomCode
    );
    if (roomConflict) {
      return `La salle ${roomCode} est déjà occupée par ${roomConflict.className} sur ce créneau.`;
    }
    const teacherConflict = sessions.find(
      (s) =>
        s.id !== editing?.id &&
        s.day === day &&
        s.slot === slot &&
        s.teacherFull === teacherFull
    );
    if (teacherConflict) {
      return `${teacherFull} enseigne déjà en ${teacherConflict.className} sur ce créneau.`;
    }
    return null;
  }, [open, sessions, editing, day, slot, roomCode, teacherFull]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass) return;
    onSave({
      id: editing?.id,
      className: selectedClass,
      day,
      slot,
      subjectName,
      teacherFull,
      teacherShort: shortenTeacherName(teacherFull),
      roomCode,
      highlighted,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      title={editing ? 'Modifier la séance' : 'Planifier une séance'}
      subtitle={`Classe : ${selectedClass}`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Jour">
            <select
              value={day}
              onChange={(e) => setDay(e.target.value as DayOfWeek)}
              className={`${SELECT_CLASS} w-full`}
            >
              {DAYS_OF_WEEK.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Créneau">
            <select
              value={slot}
              onChange={(e) => setSlot(e.target.value as TimeSlot)}
              className={`${SELECT_CLASS} w-full`}
            >
              {TIME_SLOTS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </FormField>
        </div>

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
            {!subjects.some((s) => s.name === subjectName) ? (
              <option value={subjectName}>{subjectName}</option>
            ) : null}
          </select>
        </FormField>

        <FormField label="Enseignant">
          <select
            value={teacherFull}
            onChange={(e) => setTeacherFull(e.target.value)}
            className={`${SELECT_CLASS} w-full`}
          >
            {teachers.map((t) => (
              <option key={t.id} value={t.fullName}>
                {t.fullName}
              </option>
            ))}
            {!teachers.some((t) => t.fullName === teacherFull) ? (
              <option value={teacherFull}>{teacherFull}</option>
            ) : null}
          </select>
        </FormField>

        <FormField label="Salle">
          <select
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
            className={`${SELECT_CLASS} w-full`}
          >
            {rooms.map((r) => (
              <option key={r.id} value={r.code}>
                {r.code} ({r.type})
              </option>
            ))}
            {!rooms.some((r) => r.code === roomCode) ? (
              <option value={roomCode}>{roomCode}</option>
            ) : null}
          </select>
        </FormField>

        <label className="flex items-center gap-2 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={highlighted}
            onChange={(e) => setHighlighted(e.target.checked)}
            className="rounded border-light-outline-variant dark:border-dark-outline-variant accent-light-primary dark:accent-dark-primary"
          />
          <span>Mettre en évidence (matière principale)</span>
        </label>

        {conflictMessage ? (
          <div className="rounded-lg bg-light-tertiary-container text-light-on-tertiary-container dark:bg-dark-tertiary-container dark:text-dark-on-tertiary-container p-3 flex items-start gap-2 text-body-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{conflictMessage}</span>
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-2 pt-2">
          <div>
            {editing ? (
              <Button
                variant="ghost"
                className="text-light-error dark:text-dark-error"
                onClick={() => {
                  onDelete(editing.id);
                  onClose();
                }}
              >
                <Trash2 className="w-4 h-4" />
                <span>Retirer</span>
              </Button>
            ) : null}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" disabled={Boolean(conflictMessage)}>
              {editing ? 'Enregistrer' : 'Planifier'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
