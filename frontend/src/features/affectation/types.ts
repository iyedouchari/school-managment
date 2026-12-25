export type AssignmentRole = 'Prof. principal' | 'Intervenant';

export interface Assignment {
  id: string;
  teacherName: string;
  subjectName: string;
  className: string;
  weeklyHours: number;
  role: AssignmentRole;
}
