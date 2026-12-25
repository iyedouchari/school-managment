import { useState } from 'react';
import { Eye, Plus, Trash2 } from 'lucide-react';
import {
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  PageHeader,
  StatusBadge,
  type DataTableColumn,
} from '@/components/shared';
import { useSchoolData } from '@/context/SchoolDataContext';
import { EnrollmentDetailModal } from '@/features/inscription/EnrollmentDetailModal';
import { EnrollmentFormModal } from '@/features/inscription/EnrollmentFormModal';
import type { Enrollment } from '@/features/inscription/types';

export function InscriptionsPage() {
  const {
    data,
    currentSchoolYear,
    createEnrollment,
    validateEnrollment,
    rejectEnrollment,
    deleteEnrollment,
  } = useSchoolData();
  const { enrollments, classes } = data;

  const [modalOpen, setModalOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState<Enrollment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Enrollment | null>(null);

  const columns: DataTableColumn<Enrollment>[] = [
    {
      key: 'dossierNumber',
      header: 'N° Dossier',
      cellClassName: 'font-mono text-mono-md tabular-nums whitespace-nowrap',
      render: (item) => item.dossierNumber,
    },
    {
      key: 'studentName',
      header: 'Élève',
      cellClassName: 'font-label text-label-lg whitespace-nowrap',
      render: (item) => item.studentName,
    },
    {
      key: 'requestedClass',
      header: 'Classe demandée',
      cellClassName: 'font-body text-body-md whitespace-nowrap',
      render: (item) => item.requestedClass,
    },
    {
      key: 'submittedDate',
      header: 'Date de dépôt',
      cellClassName:
        'font-mono text-body-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap',
      render: (item) => item.submittedDate,
    },
    {
      key: 'status',
      header: 'Statut',
      render: (item) => (
        <StatusBadge
          tone={
            item.status === 'Validée'
              ? 'success'
              : item.status === 'En attente'
                ? 'warning'
                : 'error'
          }
        >
          {item.status}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Décision',
      align: 'right',
      cellClassName: 'whitespace-nowrap',
      render: (item) => (
        <div className="inline-flex items-center gap-1.5">
          {item.status === 'En attente' ? (
            <Button
              variant="success"
              size="sm"
              onClick={() => validateEnrollment(item.id)}
            >
              Valider
            </Button>
          ) : null}
          <button
            type="button"
            onClick={() => setDetailTarget(item)}
            aria-label={`Voir le dossier ${item.dossierNumber}`}
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(item)}
            aria-label={`Supprimer ${item.dossierNumber}`}
            className="p-1.5 rounded-lg text-light-error dark:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/40 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Inscriptions scolaires"
        subtitle={`Validation des dossiers d'inscription et affectation dans les classes • Année ${currentSchoolYear.label}.`}
        actions={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            <span>Nouvelle inscription</span>
          </Button>
        }
      />

      <Card className="p-6 flex flex-col gap-4">
        <DataTable
          data={enrollments}
          columns={columns}
          keyExtractor={(item) => item.id}
          emptyMessage="Aucun dossier d'inscription pour le moment."
          emptyActionLabel="Nouvelle inscription"
          onEmptyAction={() => setModalOpen(true)}
        />
      </Card>

      <EnrollmentDetailModal
        enrollment={detailTarget}
        onClose={() => setDetailTarget(null)}
        onValidate={validateEnrollment}
        onReject={rejectEnrollment}
      />

      <EnrollmentFormModal
        open={modalOpen}
        classes={classes}
        onClose={() => setModalOpen(false)}
        onCreate={createEnrollment}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer ce dossier ?"
        description={`Le dossier ${deleteTarget?.dossierNumber ?? ''} sera retiré.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteEnrollment(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </>
  );
}
