import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { DAYS_OF_WEEK, TIME_SLOTS } from '@/api/seedData';
import { Button, Card, PageHeader, SELECT_CLASS } from '@/components/shared';
import { useSchoolData } from '@/context/SchoolDataContext';
import { TimetableSessionModal } from '@/features/emploiDuTemps/TimetableSessionModal';
import type { DayOfWeek, TimeSlot, TimetableSession } from '@/features/emploiDuTemps/types';

export function EmploiDuTempsPage() {
  const { data, saveSession, deleteSession } = useSchoolData();
  const { timetable: sessions, classes, subjects, teachers, rooms } = data;

  const [selectedClass, setSelectedClass] = useState(classes[0]?.name ?? 'Terminale S2');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TimetableSession | null>(null);
  const [presetDay, setPresetDay] = useState<DayOfWeek>('Lundi');
  const [presetSlot, setPresetSlot] = useState<TimeSlot>('14:00 – 16:00');

  const classSessions = useMemo(
    () => sessions.filter((s) => s.className === selectedClass),
    [sessions, selectedClass]
  );

  const findSession = (d: DayOfWeek, t: TimeSlot) =>
    classSessions.find((s) => s.day === d && s.slot === t);

  const openCreate = (d?: DayOfWeek, t?: TimeSlot) => {
    setEditing(null);
    setPresetDay(d ?? 'Lundi');
    setPresetSlot(t ?? '14:00 – 16:00');
    setModalOpen(true);
  };

  const openEdit = (session: TimetableSession) => {
    setEditing(session);
    setModalOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Emplois du temps"
        subtitle="Planification hebdomadaire des séances par classe, enseignant et salle."
        actions={
          <>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              aria-label="Sélectionner une classe"
              className={SELECT_CLASS}
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.name}>
                  {cls.name}
                </option>
              ))}
            </select>
            <Button variant="primary" onClick={() => openCreate()}>
              <Plus className="w-4 h-4" />
              <span>Planifier une séance</span>
            </Button>
          </>
        }
      />

      <Card className="p-6 flex flex-col gap-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <th className="py-3 px-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant w-32">
                  Horaire
                </th>
                {DAYS_OF_WEEK.map((d) => (
                  <th
                    key={d}
                    className="py-3 px-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {TIME_SLOTS.map((t) => (
                <tr key={t}>
                  <td className="py-3 px-3 font-mono text-body-sm tabular-nums whitespace-nowrap align-top">
                    {t}
                  </td>
                  {DAYS_OF_WEEK.map((d) => {
                    const session = findSession(d, t);
                    return (
                      <td key={`${d}-${t}`} className="py-2.5 px-2 align-top w-[18%]">
                        {session ? (
                          <button
                            type="button"
                            onClick={() => openEdit(session)}
                            className={`w-full text-left rounded-lg p-2.5 transition-opacity hover:opacity-90 cursor-pointer ${
                              session.highlighted
                                ? 'bg-light-primary/10 text-light-primary dark:bg-dark-primary/15 dark:text-dark-primary'
                                : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                            }`}
                          >
                            <p className="font-label text-label-md truncate">
                              {session.subjectName}
                            </p>
                            <p
                              className={`font-body text-body-sm truncate ${
                                session.highlighted
                                  ? 'opacity-85'
                                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                              }`}
                            >
                              {session.teacherShort} • {session.roomCode}
                            </p>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openCreate(d, t)}
                            aria-label={`Planifier un cours le ${d} de ${t}`}
                            className="w-full h-[54px] rounded-lg border border-dashed border-transparent hover:border-light-outline-variant dark:hover:border-dark-outline-variant hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-high/40 flex items-center justify-center text-light-on-surface-variant/0 hover:text-light-on-surface-variant dark:hover:text-dark-on-surface-variant transition-colors cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <TimetableSessionModal
        open={modalOpen}
        editing={editing}
        presetDay={presetDay}
        presetSlot={presetSlot}
        selectedClass={selectedClass}
        sessions={sessions}
        subjects={subjects}
        teachers={teachers}
        rooms={rooms}
        onClose={() => setModalOpen(false)}
        onSave={saveSession}
        onDelete={deleteSession}
      />
    </>
  );
}
