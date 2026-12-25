export type StudentStatus = 'Inscrit' | 'Dossier incomplet' | 'Transféré';

export interface Student {
  id: string;
  matricule: string;
  fullName: string;
  className: string;
  level: string;
  birthDate: string;
  status: StudentStatus;
  email?: string;
  guardianPhone?: string;
}
