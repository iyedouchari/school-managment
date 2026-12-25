import { Button, Modal } from '@/components/shared';
import type { Enrollment } from './types';

interface EnrollmentDetailModalProps {
  enrollment: Enrollment | null;
  onClose: () => void;
  onValidate: (id: string) => void;
  onReject: (id: string) => void;
}

export function EnrollmentDetailModal({
  enrollment,
  onClose,
  onValidate,
  onReject,
}: EnrollmentDetailModalProps) {
  return (
    <Modal
      open={Boolean(enrollment)}
      title={enrollment?.studentName ?? "Dossier d'inscription"}
      subtitle={enrollment ? `Dossier ${enrollment.dossierNumber}` : undefined}
      onClose={onClose}
    >
      {enrollment ? (
        <div className="flex flex-col gap-3">
          <dl className="grid grid-cols-2 gap-3 text-body-md">
            <div>
              <dt className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Classe demandée
              </dt>
              <dd>{enrollment.requestedClass}</dd>
            </div>
            <div>
              <dt className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Date de dépôt
              </dt>
              <dd className="font-mono text-mono-md tabular-nums">
                {enrollment.submittedDate}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Date de naissance
              </dt>
              <dd className="font-mono text-mono-md tabular-nums">
                {enrollment.birthDate || '—'}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Contact responsable
              </dt>
              <dd>{enrollment.guardianContact || 'Non renseigné'}</dd>
            </div>
            <div className="col-span-2">
              <dt className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Notes administratives
              </dt>
              <dd className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {enrollment.notes || 'Aucune note complémentaire.'}
              </dd>
            </div>
          </dl>
          <div className="flex justify-end gap-2 pt-2">
            {enrollment.status === 'En attente' ? (
              <>
                <Button
                  variant="danger"
                  onClick={() => {
                    onReject(enrollment.id);
                    onClose();
                  }}
                >
                  Refuser
                </Button>
                <Button
                  variant="success"
                  onClick={() => {
                    onValidate(enrollment.id);
                    onClose();
                  }}
                >
                  Valider l&apos;inscription
                </Button>
              </>
            ) : (
              <Button variant="secondary" onClick={onClose}>
                Fermer
              </Button>
            )}
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
