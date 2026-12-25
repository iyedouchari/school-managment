import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Button, Card, ConfirmDialog, PageHeader, StatusBadge } from '@/components/shared';
import { useSchoolData } from '@/context/SchoolDataContext';
import { LevelFormModal } from '@/features/niveau/LevelFormModal';
import type { Level } from '@/features/niveau/types';

export function NiveauxPage() {
  const { data, saveLevel, deleteLevel } = useSchoolData();
  const levels = data.levels;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Level | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Level | null>(null);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (level: Level) => {
    setEditing(level);
    setModalOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Niveaux scolaires"
        subtitle="Organisation des cycles d'enseignement et répartition des classes par niveau."
        actions={
          <Button variant="primary" onClick={openCreate}>
            <Plus className="w-4 h-4" />
            <span>Nouveau niveau</span>
          </Button>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {levels.map((level) => (
          <Card key={level.id} className="h-full p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                  {level.code}
                </span>
                <h2 className="font-title text-title-lg mt-0.5">{level.name}</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {level.description}
                </p>
              </div>
              <StatusBadge tone={level.status === 'Actif' ? 'success' : 'neutral'}>
                {level.status}
              </StatusBadge>
            </div>
            <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 font-body text-body-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>{level.classCount} classes</span>
                <span aria-hidden="true">·</span>
                <span>{level.studentCount} élèves</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(level)}
                  aria-label={`Modifier ${level.name}`}
                  className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(level)}
                  aria-label={`Supprimer ${level.name}`}
                  className="p-1.5 rounded-lg text-light-error dark:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </section>

      <LevelFormModal
        open={modalOpen}
        editing={editing}
        levelCount={levels.length}
        onClose={() => setModalOpen(false)}
        onSave={saveLevel}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer ce niveau ?"
        description={`Le niveau ${deleteTarget?.name ?? ''} sera retiré.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteLevel(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </>
  );
}
