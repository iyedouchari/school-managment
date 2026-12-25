import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  PageHeader,
  SELECT_CLASS,
  StatusBadge,
  type DataTableColumn,
} from '@/components/shared';
import { useSchoolData } from '@/context/SchoolDataContext';
import { AssignmentFormModal } from '@/features/affectation/AssignmentFormModal';
import type { Assignment } from '@/features/affectation/types';

export function AffectationsPage() {
  const { data, currentSchoolYear, saveAssignment, deleteAssignment } = useSchoolData();
  const { assignments, teachers, subjects, classes } = data;

  const [classFilter, setClassFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Assignment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Assignment | null>(null);

  const filtered = useMemo(
    () =>
      classFilter === 'all'
        ? assignments
        : assignments.filter((a) => a.className === classFilter),
    [assignments, classFilter]
  );

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (assignment: Assignment) => {
    setEditing(assignment);
    setModalOpen(true);
  };

  const columns: DataTableColumn<Assignment>[] = [
    {
      key: 'teacherName',
      header: 'Enseignant',
      cellClassName: 'font-label text-label-lg whitespace-nowrap',
      render: (item) => item.teacherName,
    },
    {
      key: 'subjectName',
      header: 'Matière',
      cellClassName: 'font-body text-body-md',
      render: (item) => item.subjectName,
    },
    {
      key: 'className',
      header: 'Classe',
      cellClassName: 'font-body text-body-md whitespace-nowrap',
      render: (item) => item.className,
    },
    {
      key: 'weeklyHours',
      header: 'Heures / sem.',
      cellClassName: 'font-mono text-body-sm tabular-nums whitespace-nowrap',
      render: (item) => `${item.weeklyHours} h`,
    },
    {
      key: 'role',
      header: 'Rôle',
      render: (item) => (
        <StatusBadge tone={item.role === 'Prof. principal' ? 'success' : 'neutral'}>
          {item.role}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cellClassName: 'whitespace-nowrap',
      render: (item) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEdit(item)}
            aria-label={`Modifier l'affectation de ${item.teacherName}`}
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(item)}
            aria-label={`Supprimer l'affectation de ${item.teacherName}`}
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
        title="Affectations pédagogiques"
        subtitle={`Attribution des enseignants aux classes et matières • Année scolaire ${currentSchoolYear.label}.`}
        actions={
          <>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              aria-label="Filtrer par classe"
              className={SELECT_CLASS}
            >
              <option value="all">Toutes les classes</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.name}>
                  {cls.name}
                </option>
              ))}
            </select>
            <Button variant="primary" onClick={openCreate}>
              <Plus className="w-4 h-4" />
              <span>Nouvelle affectation</span>
            </Button>
          </>
        }
      />

      <Card className="p-6 flex flex-col gap-4">
        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(item) => item.id}
          emptyMessage="Aucune affectation pour cette sélection."
          emptyActionLabel="Afficher toutes les classes"
          onEmptyAction={() => setClassFilter('all')}
        />
      </Card>

      <AssignmentFormModal
        open={modalOpen}
        editing={editing}
        teachers={teachers}
        subjects={subjects}
        classes={classes}
        onClose={() => setModalOpen(false)}
        onSave={saveAssignment}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cette affectation ?"
        description={`L'affectation de ${deleteTarget?.teacherName ?? ''} (${deleteTarget?.subjectName ?? ''}) sera retirée.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteAssignment(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </>
  );
}
