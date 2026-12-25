import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  PageHeader,
  type DataTableColumn,
} from '@/components/shared';
import { useSchoolData } from '@/context/SchoolDataContext';
import { SubjectFormModal } from '@/features/matiere/SubjectFormModal';
import type { Subject } from '@/features/matiere/types';

export function MatieresPage() {
  const { data, saveSubject, deleteSubject } = useSchoolData();
  const subjects = data.subjects;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (subject: Subject) => {
    setEditing(subject);
    setModalOpen(true);
  };

  const columns: DataTableColumn<Subject>[] = [
    {
      key: 'code',
      header: 'Code',
      cellClassName: 'font-mono text-mono-md whitespace-nowrap',
      render: (subject) => subject.code,
    },
    {
      key: 'name',
      header: 'Matière',
      cellClassName: 'font-label text-label-lg',
      render: (subject) => subject.name,
    },
    {
      key: 'coefficient',
      header: 'Coefficient',
      cellClassName: 'font-mono text-body-sm tabular-nums',
      render: (subject) => subject.coefficient,
    },
    {
      key: 'weeklyHours',
      header: 'Volume hebdo',
      cellClassName: 'font-mono text-body-sm tabular-nums whitespace-nowrap',
      render: (subject) => `${subject.weeklyHours} h / sem.`,
    },
    {
      key: 'teacherCount',
      header: 'Enseignants',
      cellClassName: 'font-mono text-body-sm tabular-nums',
      render: (subject) => subject.teacherCount,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cellClassName: 'whitespace-nowrap',
      render: (subject) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEdit(subject)}
            aria-label={`Modifier ${subject.name}`}
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(subject)}
            aria-label={`Supprimer ${subject.name}`}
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
        title="Catalogue des matières"
        subtitle={`${subjects.length} matières officielles • Coefficients et volumes horaires par niveau.`}
        actions={
          <Button variant="primary" onClick={openCreate}>
            <Plus className="w-4 h-4" />
            <span>Ajouter une matière</span>
          </Button>
        }
      />

      <Card className="p-6 flex flex-col gap-4">
        <DataTable
          data={subjects}
          columns={columns}
          keyExtractor={(subject) => subject.id}
          emptyMessage="Aucune matière dans le catalogue."
          emptyActionLabel="Ajouter une matière"
          onEmptyAction={openCreate}
        />
      </Card>

      <SubjectFormModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
        onSave={saveSubject}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cette matière ?"
        description={`La matière ${deleteTarget?.name ?? ''} sera retirée du catalogue.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteSubject(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </>
  );
}
