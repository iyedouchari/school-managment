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
import { RoomFormModal } from '@/features/salle/RoomFormModal';
import type { Room } from '@/features/salle/types';

export function SallesPage() {
  const { data, saveRoom, deleteRoom } = useSchoolData();
  const rooms = data.rooms;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Room | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Room | null>(null);

  const availableCount = rooms.filter((r) => r.status === 'Disponible').length;

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (room: Room) => {
    setEditing(room);
    setModalOpen(true);
  };

  const columns: DataTableColumn<Room>[] = [
    {
      key: 'code',
      header: 'Salle',
      cellClassName: 'font-mono text-mono-md whitespace-nowrap',
      render: (room) => room.code,
    },
    {
      key: 'building',
      header: 'Bâtiment',
      cellClassName: 'font-body text-body-md',
      render: (room) => room.building,
    },
    {
      key: 'type',
      header: 'Type',
      cellClassName: 'font-body text-body-md',
      render: (room) => room.type,
    },
    {
      key: 'capacity',
      header: 'Capacité',
      cellClassName: 'font-mono text-body-sm tabular-nums whitespace-nowrap',
      render: (room) => `${room.capacity} ${room.unitLabel}`,
    },
    {
      key: 'status',
      header: 'Disponibilité',
      render: (room) => (
        <StatusBadge
          tone={
            room.status === 'Disponible'
              ? 'success'
              : room.status === 'Maintenance'
                ? 'warning'
                : 'error'
          }
        >
          {room.status}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cellClassName: 'whitespace-nowrap',
      render: (room) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEdit(room)}
            aria-label={`Modifier ${room.code}`}
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(room)}
            aria-label={`Supprimer ${room.code}`}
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
        title="Salles et équipements"
        subtitle={`${availableCount} salles disponibles • Bâtiments A, B et Laboratoires scientifiques.`}
        actions={
          <Button variant="primary" onClick={openCreate}>
            <Plus className="w-4 h-4" />
            <span>Ajouter une salle</span>
          </Button>
        }
      />

      <Card className="p-6 flex flex-col gap-4">
        <DataTable
          data={rooms}
          columns={columns}
          keyExtractor={(room) => room.id}
          emptyMessage="Aucune salle enregistrée."
          emptyActionLabel="Ajouter une salle"
          onEmptyAction={openCreate}
        />
      </Card>

      <RoomFormModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
        onSave={saveRoom}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cette salle ?"
        description={`La salle ${deleteTarget?.code ?? ''} sera retirée.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteRoom(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </>
  );
}
