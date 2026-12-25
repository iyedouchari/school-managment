import { useMemo, useState } from 'react';
import { Eye, Pencil, Trash2, UserPlus } from 'lucide-react';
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
import { StudentDetailModal } from '@/features/eleve/StudentDetailModal';
import { StudentFormModal } from '@/features/eleve/StudentFormModal';
import type { Student } from '@/features/eleve/types';

export function ElevesPage() {
  const { data, currentSchoolYear, saveStudent, deleteStudent } = useSchoolData();
  const { students, levels, classes } = data;

  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');

  const [detailTarget, setDetailTarget] = useState<Student | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchText =
        !q ||
        s.matricule.toLowerCase().includes(q) ||
        s.fullName.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q);
      const matchLevel = levelFilter === 'all' || s.level === levelFilter;
      const matchClass = classFilter === 'all' || s.className === classFilter;
      return matchText && matchLevel && matchClass;
    });
  }, [students, search, levelFilter, classFilter]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (student: Student) => {
    setEditing(student);
    setModalOpen(true);
  };

  const columns: DataTableColumn<Student>[] = [
    {
      key: 'matricule',
      header: 'Matricule',
      cellClassName: 'font-mono text-mono-md tabular-nums whitespace-nowrap',
      render: (student) => student.matricule,
    },
    {
      key: 'fullName',
      header: 'Nom & Prénom',
      cellClassName: 'font-label text-label-lg whitespace-nowrap',
      render: (student) => student.fullName,
    },
    {
      key: 'className',
      header: 'Classe',
      cellClassName: 'font-body text-body-md whitespace-nowrap',
      render: (student) => student.className,
    },
    {
      key: 'birthDate',
      header: 'Date de naissance',
      cellClassName:
        'font-mono text-body-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap',
      render: (student) => student.birthDate,
    },
    {
      key: 'status',
      header: 'Statut',
      render: (student) => (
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
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cellClassName: 'whitespace-nowrap',
      render: (student) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => setDetailTarget(student)}
            aria-label={`Détails de ${student.fullName}`}
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => openEdit(student)}
            aria-label={`Modifier ${student.fullName}`}
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(student)}
            aria-label={`Supprimer ${student.fullName}`}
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
        title="Répertoire des élèves"
        subtitle={`${students.length} élèves enregistrés • Année scolaire ${currentSchoolYear.label}`}
        actions={
          <Button variant="primary" onClick={openCreate}>
            <UserPlus className="w-4 h-4" />
            <span>Ajouter un élève</span>
          </Button>
        }
      />

      <Card className="p-6 flex flex-col gap-4">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Rechercher par matricule, nom ou classe…"
          ariaLabel="Rechercher un élève"
          filters={
            <>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                aria-label="Filtrer par niveau"
                className={SELECT_CLASS}
              >
                <option value="all">Tous les niveaux</option>
                {levels.map((lvl) => (
                  <option key={lvl.id} value={lvl.name}>
                    {lvl.name}
                  </option>
                ))}
              </select>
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
            </>
          }
        />

        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(student) => student.id}
          emptyMessage="Aucun élève trouvé avec les filtres actuels."
          emptyActionLabel="Réinitialiser"
          onEmptyAction={() => {
            setSearch('');
            setLevelFilter('all');
            setClassFilter('all');
          }}
        />
      </Card>

      <StudentDetailModal
        student={detailTarget}
        onClose={() => setDetailTarget(null)}
        onEdit={openEdit}
      />

      <StudentFormModal
        open={modalOpen}
        editing={editing}
        studentCount={students.length}
        classes={classes}
        onClose={() => setModalOpen(false)}
        onSave={saveStudent}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cet élève ?"
        description={`La fiche de ${deleteTarget?.fullName ?? ''} sera définitivement retirée.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteStudent(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </>
  );
}
