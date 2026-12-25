export type DayOfWeek = 'Lundi' | 'Mardi' | 'Mercredi' | 'Jeudi' | 'Vendredi';

export type TimeSlot =
  | '08:00 – 10:00'
  | '10:15 – 12:15'
  | '14:00 – 16:00'
  | '16:15 – 17:45';

export interface TimetableSession {
  id: string;
  className: string;
  day: DayOfWeek;
  slot: TimeSlot;
  subjectName: string;
  teacherShort: string;
  teacherFull: string;
  roomCode: string;
  highlighted?: boolean;
}
