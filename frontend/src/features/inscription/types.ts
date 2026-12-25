export type EnrollmentStatus = 'En attente' | 'Validée' | 'Refusée';

export interface Enrollment {
  id: string;
  dossierNumber: string;
  studentName: string;
  requestedClass: string;
  submittedDate: string;
  status: EnrollmentStatus;
  birthDate?: string;
  guardianContact?: string;
  notes?: string;
}
