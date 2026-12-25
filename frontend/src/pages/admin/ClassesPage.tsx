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
import { ClassFormModal } from '@/features/classe/ClassFormModal';
import type { SchoolClass } from '@/features/classe/types';

export function ClassesPage() {
  const { data, saveClass, deleteClass } = useSchoolData();
  const { classes, levels, tracks, teachers } = data;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SchoolClass | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SchoolClass | null>(null);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (cls: SchoolClass) => {
    setEditing(cls);
    setModalOpen(true);
  };

  const columns: DataTableColumn<SchoolClass>[] = [
    {
      key: 'name',
      header: 'Classe',
      cellClassName: 'font-label text-label-lg whitespace-nowrap',
      render: (cls) => cls.name,
    },
    {
      key: 'level',
      header: 'Niveau',
      cellClassName: 'font-body text-body-md whitespace-nowrap',
      render: (cls) => cls.level,
    },
    {
      key: 'track',
      header: 'Filière',
      cellClassName: 'font-body text-body-md',
      render: (cls) => cls.track,
    },
    {
      key: 'capacity',
      header: 'Effectif / Capacité',
      cellClassName: 'font-mono text-body-sm tabular-nums whitespace-nowrap',
      render: (cls) => (
        <span
          className={
            cls.enrolled >= cls.capacity ? 'text-light-tertiary dark:text-dark-tertiary' : ''
          }
        >
          {cls.enrolled} / {cls.capacity}
        </span>
      ),
    },
    {
      key: 'homeroomTeacher',
      header: 'Professeur principal',
      cellClassName: 'font-body text-body-md whitespace-nowrap',
      render: (cls) => cls.homeroomTeacher,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cellClassName: 'whitespace-nowrap',
      render: (cls) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEdit(cls)}
            aria-label={`Modifier ${cls.name}`}
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(cls)}
            aria-label={`Supprimer ${cls.name}`}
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
        title="Gestion des classes"
        subtitle={`${classes.length} classes ouvertes • Capacité d'accueil et professeur principal.`}
        actions={
          <Button variant="primary" onClick={openCreate}>
            <Plus className="w-4 h-4" />
            <span>Créer une classe</span>
          </Button>
        }
      />

      <Card className="p-6 flex flex-col gap-4">
        <DataTable
          data={classes}
          columns={columns}
          keyExtractor={(cls) => cls.id}
          emptyMessage="Aucune classe créée pour le moment."
          emptyActionLabel="Créer une classe"
          onEmptyAction={openCreate}
        />
      </Card>

      <ClassFormModal
        open={modalOpen}
        editing={editing}
        levels={levels}
        tracks={tracks}
        teachers={teachers}
        onClose={() => setModalOpen(false)}
        onSave={saveClass}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cette classe ?"
        description={`La classe ${deleteTarget?.name ?? ''} sera retirée.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteClass(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </>
  );
}
