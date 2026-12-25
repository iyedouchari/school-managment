export type RoomStatus = 'Disponible' | 'Maintenance' | 'Indisponible';

export interface Room {
  id: string;
  code: string;
  building: string;
  type: string;
  capacity: number;
  unitLabel: 'places' | 'postes';
  status: RoomStatus;
}
