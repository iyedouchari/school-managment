export type PeriodStatus = 'En cours' | 'À venir' | 'Clôturée';

export interface AcademicPeriod {
  id: string;
  code: string;
  label: string;
  schoolYearId: string;
  startDate: string;
  endDate: string;
  status: PeriodStatus;
  isCurrent: boolean;
}
