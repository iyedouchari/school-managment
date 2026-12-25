import { useMemo, useState } from 'react';
import { Pencil, Trash2, UserPlus } from 'lucide-react';
import {
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  PageHeader,
  SearchBar,
  SELECT_CLASS,
  StatusBadge,
  type DataTableColumn,
} from '@/components/shared';
import { useSchoolData } from '@/context/SchoolDataContext';
import { TeacherFormModal } from '@/features/enseignant/TeacherFormModal';
import type { Teacher } from '@/features/enseignant/types';

export function EnseignantsPage() {
  const { data, saveTeacher, deleteTeacher } = useSchoolData();
  const teachers = data.teachers;

  const [search, setSearch] = useState('');
  const [disciplineFilter, setDisciplineFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Teacher | null>(null);

  const disciplines = useMemo(
    () => Array.from(new Set(teachers.map((t) => t.specialty))).sort(),
    [teachers]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teachers.filter((t) => {
      const matchText =
        !q ||
        t.code.toLowerCase().includes(q) ||
        t.fullName.toLowerCase().includes(q) ||
        t.specialty.toLowerCase().includes(q);
      const matchDiscipline = disciplineFilter === 'all' || t.specialty === disciplineFilter;
      return matchText && matchDiscipline;
    });
  }, [teachers, search, disciplineFilter]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (teacher: Teacher) => {
    setEditing(teacher);
    setModalOpen(true);
  };

  const columns: DataTableColumn<Teacher>[] = [
    {
      key: 'code',
      header: 'Code',
      cellClassName: 'font-mono text-mono-md tabular-nums whitespace-nowrap',
      render: (t) => t.code,
    },
    {
      key: 'fullName',
      header: 'Enseignant',
      cellClassName: 'font-label text-label-lg whitespace-nowrap',
      render: (t) => t.fullName,
    },
    {
      key: 'specialty',
      header: 'Spécialité',
      cellClassName: 'font-body text-body-md',
      render: (t) => t.specialty,
    },
    {
      key: 'weeklyHours',
      header: 'Volume horaire',
      cellClassName: 'font-mono text-body-sm tabular-nums whitespace-nowrap',
      render: (t) => `${t.weeklyHours} h / sem.`,
    },
    {
      key: 'status',
      header: 'Statut',
      render: (t) => (
        <StatusBadge tone={t.status === 'Titulaire' ? 'success' : 'neutral'}>
          {t.status}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cellClassName: 'whitespace-nowrap',
      render: (t) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEdit(t)}
            aria-label={`Modifier ${t.fullName}`}
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(t)}
            aria-label={`Supprimer ${t.fullName}`}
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
        title="Corps enseignant"
        subtitle={`${teachers.length} enseignants titulaires et contractuels • Charge horaire hebdomadaire`}
        actions={
          <Button variant="primary" onClick={openCreate}>
            <UserPlus className="w-4 h-4" />
            <span>Nouvel enseignant</span>
          </Button>
        }
      />

      <Card className="p-6 flex flex-col gap-4">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Rechercher un enseignant ou une spécialité…"
          ariaLabel="Rechercher un enseignant"
          filters={
            <select
              value={disciplineFilter}
              onChange={(e) => setDisciplineFilter(e.target.value)}
              aria-label="Filtrer par discipline"
              className={SELECT_CLASS}
            >
              <option value="all">Toutes les disciplines</option>
              {disciplines.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          }
        />

        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(t) => t.id}
          emptyMessage="Aucun enseignant ne correspond à votre recherche."
          emptyActionLabel="Tout afficher"
          onEmptyAction={() => {
            setSearch('');
            setDisciplineFilter('all');
          }}
        />
      </Card>

      <TeacherFormModal
        open={modalOpen}
        editing={editing}
        teacherCount={teachers.length}
        onClose={() => setModalOpen(false)}
        onSave={saveTeacher}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cet enseignant ?"
        description={`${deleteTarget?.fullName ?? ''} sera retiré du répertoire.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteTeacher(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </>
  );
}
