import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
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
import { TrackFormModal } from '@/features/filiere/TrackFormModal';
import type { Track } from '@/features/filiere/types';

export function FilieresPage() {
  const { data, saveTrack, deleteTrack } = useSchoolData();
  const { tracks, levels } = data;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Track | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Track | null>(null);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (track: Track) => {
    setEditing(track);
    setModalOpen(true);
  };

  const columns: DataTableColumn<Track>[] = [
    {
      key: 'code',
      header: 'Code',
      cellClassName: 'font-mono text-mono-md whitespace-nowrap',
      render: (track) => track.code,
    },
    {
      key: 'name',
      header: 'Intitulé de la filière',
      cellClassName: 'font-label text-label-lg',
      render: (track) => track.name,
    },
    {
      key: 'levels',
      header: 'Niveaux concernés',
      cellClassName: 'font-body text-body-md',
      render: (track) => track.levels.join(', '),
    },
    {
      key: 'classCount',
      header: 'Classes',
      cellClassName: 'font-mono text-body-sm tabular-nums whitespace-nowrap',
      render: (track) => `${track.classCount} classes`,
    },
    {
      key: 'status',
      header: 'Statut',
      render: (track) => (
        <StatusBadge tone={track.status === 'Active' ? 'success' : 'neutral'}>
          {track.status}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cellClassName: 'whitespace-nowrap',
      render: (track) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEdit(track)}
            aria-label={`Modifier ${track.name}`}
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(track)}
            aria-label={`Supprimer ${track.name}`}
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
        title="Filières et spécialités"
        subtitle={`${tracks.filter((t) => t.status === 'Active').length} filières actives rattachées aux niveaux du lycée général et technologique.`}
        actions={
          <Button variant="primary" onClick={openCreate}>
            <Plus className="w-4 h-4" />
            <span>Nouvelle filière</span>
          </Button>
        }
      />

      <Card className="p-6 flex flex-col gap-4">
        <DataTable
          data={tracks}
          columns={columns}
          keyExtractor={(track) => track.id}
          emptyMessage="Aucune filière enregistrée."
          emptyActionLabel="Créer une filière"
          onEmptyAction={openCreate}
        />
      </Card>

      <TrackFormModal
        open={modalOpen}
        editing={editing}
        levels={levels}
        onClose={() => setModalOpen(false)}
        onSave={saveTrack}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cette filière ?"
        description={`La filière ${deleteTarget?.name ?? ''} sera retirée.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteTrack(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </>
  );
}
