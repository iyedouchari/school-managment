export type ActiveStatus = 'Active' | 'Archivée';

export interface Track {
  id: string;
  code: string;
  name: string;
  levels: string[];
  classCount: number;
  status: ActiveStatus;
}
