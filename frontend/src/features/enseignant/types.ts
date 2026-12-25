export type TeacherStatus = 'Titulaire' | 'Contractuel';

export interface Teacher {
  id: string;
  code: string;
  fullName: string;
  specialty: string;
  weeklyHours: number;
  status: TeacherStatus;
  email?: string;
}
