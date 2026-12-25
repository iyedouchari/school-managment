import type { Assignment } from '@/features/affectation/types';
import type { SchoolYear } from '@/features/anneeScolaire/types';
import type { SchoolClass } from '@/features/classe/types';
import type { Student } from '@/features/eleve/types';
import type { TimetableSession } from '@/features/emploiDuTemps/types';
import type { Teacher } from '@/features/enseignant/types';
import type { Track } from '@/features/filiere/types';
import type { Enrollment } from '@/features/inscription/types';
import type { Subject } from '@/features/matiere/types';
import type { Level } from '@/features/niveau/types';
import type { AcademicPeriod } from '@/features/periode/types';
import type { Room } from '@/features/salle/types';
import type { UserAccount } from '@/features/utilisateur/types';

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
}

export interface AppData {
  schoolYears: SchoolYear[];
  periods: AcademicPeriod[];
  users: UserAccount[];
  students: Student[];
  teachers: Teacher[];
  tracks: Track[];
  levels: Level[];
  classes: SchoolClass[];
  subjects: Subject[];
  rooms: Room[];
  assignments: Assignment[];
  enrollments: Enrollment[];
  timetable: TimetableSession[];
  activities: ActivityItem[];
}
