export type LevelStatus = 'Actif' | 'Inactif';

export interface Level {
  id: string;
  code: string;
  name: string;
  description: string;
  classCount: number;
  studentCount: number;
  status: LevelStatus;
}
