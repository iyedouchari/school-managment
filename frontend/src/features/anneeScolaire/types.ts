export type SchoolYearStatus = 'En cours' | 'Préparation' | 'Clôturée';

export interface SchoolYear {
  id: string;
  label: string;
  startDate: string;
  endDate: string;
  status: SchoolYearStatus;
  isCurrent: boolean;
}
