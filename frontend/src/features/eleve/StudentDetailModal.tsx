import { Button, Modal, StatusBadge } from '@/components/shared';
import type { Student } from './types';

interface StudentDetailModalProps {
  student: Student | null;
  onClose: () => void;
  onEdit: (student: Student) => void;
}

export function StudentDetailModal({ student, onClose, onEdit }: StudentDetailModalProps) {
  return (
    <Modal
      open={Boolean(student)}
      title={student?.fullName ?? 'Fiche élève'}
      subtitle={student ? `Matricule ${student.matricule}` : undefined}
      onClose={onClose}
    >
      {student ? (
        <div className="flex flex-col gap-3">
          <dl className="grid grid-cols-2 gap-3 text-body-md">
            <div>
              <dt className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Classe
              </dt>
              <dd>{student.className}</dd>
            </div>
            <div>
              <dt className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Niveau
              </dt>
              <dd>{student.level}</dd>
            </div>
            <div>
              <dt className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Date de naissance
              </dt>
              <dd className="font-mono text-mono-md tabular-nums">{student.birthDate}</dd>
            </div>
            <div>
              <dt className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Statut
              </dt>
              <dd>
                <StatusBadge
                  tone={
                    student.status === 'Inscrit'
                      ? 'success'
                      : student.status === 'Dossier incomplet'
                        ? 'warning'
                        : 'neutral'
                  }
                >
                  {student.status}
                </StatusBadge>
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Email scolaire
              </dt>
              <dd>{student.email || 'Non renseigné'}</dd>
            </div>
            <div className="col-span-2">
              <dt className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Contact responsable légal
              </dt>
              <dd className="font-mono text-mono-md tabular-nums">
                {student.guardianPhone || 'Non renseigné'}
              </dd>
            </div>
          </dl>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={onClose}>
              Fermer
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                onClose();
                onEdit(student);
              }}
            >
              Modifier la fiche
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
