import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { apiRequest } from '@/api/client';
import { formatTodayFR, generateId } from '@/api/storage';
import type { AppData } from '@/api/types';
import { useAuth } from '@/context/AuthContext';
import type { Assignment } from '@/features/affectation/types';
import type { SchoolYear } from '@/features/anneeScolaire/types';
import type { SchoolClass } from '@/features/classe/types';
import type { Student } from '@/features/eleve/types';
import type { TimetableSession } from '@/features/emploiDuTemps/types';
import type { Teacher } from '@/features/enseignant/types';
import type { Track } from '@/features/filiere/types';
import type { Enrollment } from '@/features/inscription/types';
import type { Subject } from '@/features/matiere/types';
import type { Level } from '@/features/niveau/types';
import type { AcademicPeriod } from '@/features/periode/types';
import type { Room } from '@/features/salle/types';
import type { UserAccount, UserStatus } from '@/features/utilisateur/types';

interface SchoolDataContextValue {
  data: AppData;
  isLoading: boolean;
  currentSchoolYear: SchoolYear;
  currentPeriod: AcademicPeriod;
  pendingEnrollmentsCount: number;
  toast: string | null;
  dismissToast: () => void;
  notify: (message: string) => void;
  addActivity: (title: string, detail: string) => void;
  reloadData: () => Promise<void>;
  setCurrentSchoolYear: (id: string) => Promise<void>;
  setCurrentPeriod: (id: string) => void;
  saveUser: (input: Omit<UserAccount, 'id' | 'lastLogin'> & { id?: string }) => Promise<void>;
  updateUserStatus: (id: string, status: UserStatus) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  saveStudent: (input: Omit<Student, 'id'> & { id?: string }) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  quickEnroll: (input: { studentName: string; className: string; birthDate: string }) => Promise<void>;
  saveTeacher: (input: Omit<Teacher, 'id'> & { id?: string }) => Promise<void>;
  deleteTeacher: (id: string) => Promise<void>;
  saveTrack: (input: Omit<Track, 'id'> & { id?: string }) => Promise<void>;
  deleteTrack: (id: string) => Promise<void>;
  saveLevel: (input: Omit<Level, 'id'> & { id?: string }) => Promise<void>;
  deleteLevel: (id: string) => Promise<void>;
  saveClass: (input: Omit<SchoolClass, 'id'> & { id?: string }) => Promise<void>;
  deleteClass: (id: string) => Promise<void>;
  saveSubject: (input: Omit<Subject, 'id'> & { id?: string }) => Promise<void>;
  deleteSubject: (id: string) => Promise<void>;
  saveRoom: (input: Omit<Room, 'id'> & { id?: string }) => Promise<void>;
  deleteRoom: (id: string) => Promise<void>;
  saveAssignment: (input: Omit<Assignment, 'id'> & { id?: string }) => Promise<void>;
  deleteAssignment: (id: string) => Promise<void>;
  createEnrollment: (input: {
    studentName: string;
    requestedClass: string;
    birthDate: string;
    guardianContact: string;
    notes: string;
  }) => Promise<void>;
  validateEnrollment: (id: string) => Promise<void>;
  rejectEnrollment: (id: string) => Promise<void>;
  deleteEnrollment: (id: string) => Promise<void>;
  saveSession: (input: Omit<TimetableSession, 'id'> & { id?: string }) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
}

const EMPTY_DATA: AppData = {
  schoolYears: [],
  periods: [],
  users: [],
  students: [],
  teachers: [],
  tracks: [],
  levels: [],
  classes: [],
  subjects: [],
  rooms: [],
  assignments: [],
  enrollments: [],
  timetable: [],
  activities: [],
};

const FALLBACK_YEAR: SchoolYear = {
  id: '0',
  label: '2026–2027',
  startDate: '01/09/2026',
  endDate: '04/07/2027',
  status: 'En cours',
  isCurrent: true,
};

const FALLBACK_PERIOD: AcademicPeriod = {
  id: '0',
  code: 'T1',
  label: 'Trimestre 1',
  schoolYearId: '0',
  startDate: '01/09/2026',
  endDate: '18/12/2026',
  status: 'En cours',
  isCurrent: true,
};

type BootstrapResponse = Omit<AppData, 'activities'>;

const SchoolDataContext = createContext<SchoolDataContextValue | null>(null);

export function SchoolDataProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, authRole, token } = useAuth();
  const [data, setData] = useState<AppData>(EMPTY_DATA);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const addActivity = useCallback((title: string, detail: string) => {
    setData((prev) => ({
      ...prev,
      activities: [
        { id: generateId('act'), title, detail, timestamp: formatTodayFR() },
        ...prev.activities.slice(0, 7),
      ],
    }));
  }, []);

  const reloadData = useCallback(async () => {
    if (!isAuthenticated || authRole !== 'ADMIN' || !token) {
      setData(EMPTY_DATA);
      return;
    }
    setIsLoading(true);
    try {
      const payload = await apiRequest<BootstrapResponse>('/admin/bootstrap', { token });
      setData((prev) => ({
        ...payload,
        activities: prev.activities,
      }));
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur de chargement depuis Spring Boot.');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, authRole, token, notify]);

  useEffect(() => {
    void reloadData();
  }, [reloadData]);

  const handleApiError = useCallback(
    (err: unknown, fallback: string) => {
      notify(err instanceof Error ? err.message : fallback);
    },
    [notify]
  );

  const setCurrentSchoolYear = useCallback(
    async (id: string) => {
      try {
        await apiRequest<SchoolYear>(`/admin/school-years/${id}/activate`, {
          method: 'PATCH',
          token,
        });
        await reloadData();
        notify('Année scolaire active mise à jour.');
      } catch (err) {
        handleApiError(err, "Impossible de changer d'année scolaire.");
      }
    },
    [token, reloadData, notify, handleApiError]
  );

  const setCurrentPeriod = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        periods: prev.periods.map((p) => ({
          ...p,
          isCurrent: p.id === id,
        })),
      }));
      notify('Période académique sélectionnée.');
    },
    [notify]
  );

  // ==================== USERS ====================

  const saveUser = useCallback(
    async (input: Omit<UserAccount, 'id' | 'lastLogin'> & { id?: string }) => {
      try {
        if (input.id) {
          const updated = await apiRequest<UserAccount>(`/admin/users/${input.id}`, {
            method: 'PUT',
            token,
            body: JSON.stringify(input),
          });
          setData((prev) => ({
            ...prev,
            users: prev.users.map((u) => (u.id === input.id ? updated : u)),
          }));
          notify('Compte utilisateur mis à jour.');
        } else {
          const created = await apiRequest<UserAccount>('/admin/users', {
            method: 'POST',
            token,
            body: JSON.stringify(input),
          });
          setData((prev) => ({ ...prev, users: [created, ...prev.users] }));
          notify('Compte utilisateur créé.');
        }
      } catch (err) {
        handleApiError(err, "Erreur lors de l'enregistrement de l'utilisateur.");
      }
    },
    [token, notify, handleApiError]
  );

  const updateUserStatus = useCallback(
    async (id: string, status: UserStatus) => {
      try {
        const updated = await apiRequest<UserAccount>(`/admin/users/${id}/status`, {
          method: 'PATCH',
          token,
          body: JSON.stringify({ status }),
        });
        setData((prev) => ({
          ...prev,
          users: prev.users.map((u) => (u.id === id ? updated : u)),
        }));
        notify('Statut du compte mis à jour.');
      } catch (err) {
        handleApiError(err, 'Erreur lors de la mise à jour du statut.');
      }
    },
    [token, notify, handleApiError]
  );

  const deleteUser = useCallback(
    async (id: string) => {
      try {
        await apiRequest<void>(`/admin/users/${id}`, { method: 'DELETE', token });
        await reloadData();
        notify('Compte utilisateur supprimé.');
      } catch (err) {
        handleApiError(err, 'Erreur lors de la suppression du compte.');
      }
    },
    [token, reloadData, notify, handleApiError]
  );

  // ==================== STUDENTS ====================

  const saveStudent = useCallback(
    async (input: Omit<Student, 'id'> & { id?: string }) => {
      try {
        if (input.id) {
          await apiRequest<Student>(`/admin/students/${input.id}`, {
            method: 'PUT',
            token,
            body: JSON.stringify(input),
          });
          notify('Fiche élève mise à jour.');
        } else {
          await apiRequest<Student>('/admin/students', {
            method: 'POST',
            token,
            body: JSON.stringify(input),
          });
          notify('Élève ajouté au répertoire.');
        }
        await reloadData();
      } catch (err) {
        handleApiError(err, "Erreur lors de l'enregistrement de l'élève.");
      }
    },
    [token, reloadData, notify, handleApiError]
  );

  const deleteStudent = useCallback(
    async (id: string) => {
      try {
        await apiRequest<void>(`/admin/students/${id}`, { method: 'DELETE', token });
        await reloadData();
        notify('Fiche élève supprimée.');
      } catch (err) {
        handleApiError(err, "Erreur lors de la suppression de l'élève.");
      }
    },
    [token, reloadData, notify, handleApiError]
  );

  const quickEnroll = useCallback(
    async ({
      studentName,
      className,
      birthDate,
    }: {
      studentName: string;
      className: string;
      birthDate: string;
    }) => {
      try {
        await apiRequest<Enrollment>('/admin/enrollments', {
          method: 'POST',
          token,
          body: JSON.stringify({
            studentName,
            requestedClass: className,
            birthDate,
            status: 'ACTIVE',
          }),
        });
        addActivity('Nouvel élève inscrit', `${studentName} • ${className}`);
        await reloadData();
        notify(`${studentName} a été inscrit en ${className}.`);
      } catch (err) {
        handleApiError(err, "Erreur lors de l'inscription rapide.");
      }
    },
    [token, addActivity, reloadData, notify, handleApiError]
  );

  // ==================== TEACHERS ====================

  const saveTeacher = useCallback(
    async (input: Omit<Teacher, 'id'> & { id?: string }) => {
      try {
        if (input.id) {
          await apiRequest<Teacher>(`/admin/teachers/${input.id}`, {
            method: 'PUT',
            token,
            body: JSON.stringify(input),
          });
          notify('Fiche enseignant mise à jour.');
        } else {
          await apiRequest<Teacher>('/admin/teachers', {
            method: 'POST',
            token,
            body: JSON.stringify(input),
          });
          notify('Enseignant ajouté.');
        }
        await reloadData();
      } catch (err) {
        handleApiError(err, "Erreur lors de l'enregistrement de l'enseignant.");
      }
    },
    [token, reloadData, notify, handleApiError]
  );

  const deleteTeacher = useCallback(
    async (id: string) => {
      try {
        await apiRequest<void>(`/admin/teachers/${id}`, { method: 'DELETE', token });
        await reloadData();
        notify('Enseignant retiré du répertoire.');
      } catch (err) {
        handleApiError(err, "Erreur lors de la suppression de l'enseignant.");
      }
    },
    [token, reloadData, notify, handleApiError]
  );

  // ==================== TRACKS ====================

  const saveTrack = useCallback(
    async (input: Omit<Track, 'id'> & { id?: string }) => {
      try {
        if (input.id) {
          const updated = await apiRequest<Track>(`/admin/tracks/${input.id}`, {
            method: 'PUT',
            token,
            body: JSON.stringify({ name: input.name, description: input.levels.join(', ') }),
          });
          setData((prev) => ({
            ...prev,
            tracks: prev.tracks.map((t) => (t.id === input.id ? updated : t)),
          }));
          notify('Filière mise à jour.');
        } else {
          const created = await apiRequest<Track>('/admin/tracks', {
            method: 'POST',
            token,
            body: JSON.stringify({ name: input.name, description: input.levels.join(', ') }),
          });
          setData((prev) => ({ ...prev, tracks: [...prev.tracks, created] }));
          notify('Nouvelle filière créée.');
        }
      } catch (err) {
        handleApiError(err, "Erreur lors de l'enregistrement de la filière.");
      }
    },
    [token, notify, handleApiError]
  );

  const deleteTrack = useCallback(
    async (id: string) => {
      try {
        await apiRequest<void>(`/admin/tracks/${id}`, { method: 'DELETE', token });
        setData((prev) => ({ ...prev, tracks: prev.tracks.filter((t) => t.id !== id) }));
        notify('Filière supprimée.');
      } catch (err) {
        handleApiError(err, 'Impossible de supprimer une filière liée à des classes.');
      }
    },
    [token, notify, handleApiError]
  );

  // ==================== LEVELS ====================

  const saveLevel = useCallback(
    async (input: Omit<Level, 'id'> & { id?: string }) => {
      try {
        if (input.id) {
          const updated = await apiRequest<Level>(`/admin/levels/${input.id}`, {
            method: 'PUT',
            token,
            body: JSON.stringify({ name: input.name }),
          });
          setData((prev) => ({
            ...prev,
            levels: prev.levels.map((l) => (l.id === input.id ? updated : l)),
          }));
          notify('Niveau mis à jour.');
        } else {
          const created = await apiRequest<Level>('/admin/levels', {
            method: 'POST',
            token,
            body: JSON.stringify({ name: input.name }),
          });
          setData((prev) => ({ ...prev, levels: [...prev.levels, created] }));
          notify('Nouveau niveau créé.');
        }
      } catch (err) {
        handleApiError(err, "Erreur lors de l'enregistrement du niveau.");
      }
    },
    [token, notify, handleApiError]
  );

  const deleteLevel = useCallback(
    async (id: string) => {
      try {
        await apiRequest<void>(`/admin/levels/${id}`, { method: 'DELETE', token });
        setData((prev) => ({ ...prev, levels: prev.levels.filter((l) => l.id !== id) }));
        notify('Niveau supprimé.');
      } catch (err) {
        handleApiError(err, 'Impossible de supprimer un niveau lié à des classes.');
      }
    },
    [token, notify, handleApiError]
  );

  // ==================== CLASSES ====================

  const saveClass = useCallback(
    async (input: Omit<SchoolClass, 'id'> & { id?: string }) => {
      try {
        if (input.id) {
          const updated = await apiRequest<SchoolClass>(`/admin/classes/${input.id}`, {
            method: 'PUT',
            token,
            body: JSON.stringify(input),
          });
          setData((prev) => ({
            ...prev,
            classes: prev.classes.map((c) => (c.id === input.id ? updated : c)),
          }));
          notify('Classe mise à jour.');
        } else {
          const created = await apiRequest<SchoolClass>('/admin/classes', {
            method: 'POST',
            token,
            body: JSON.stringify(input),
          });
          setData((prev) => ({ ...prev, classes: [...prev.classes, created] }));
          notify('Nouvelle classe créée.');
        }
      } catch (err) {
        handleApiError(err, "Erreur lors de l'enregistrement de la classe.");
      }
    },
    [token, notify, handleApiError]
  );

  const deleteClass = useCallback(
    async (id: string) => {
      try {
        await apiRequest<void>(`/admin/classes/${id}`, { method: 'DELETE', token });
        setData((prev) => ({ ...prev, classes: prev.classes.filter((c) => c.id !== id) }));
        notify('Classe supprimée.');
      } catch (err) {
        handleApiError(err, 'Impossible de supprimer une classe avec inscriptions ou séances.');
      }
    },
    [token, notify, handleApiError]
  );

  // ==================== SUBJECTS ====================

  const saveSubject = useCallback(
    async (input: Omit<Subject, 'id'> & { id?: string }) => {
      try {
        if (input.id) {
          const updated = await apiRequest<Subject>(`/admin/subjects/${input.id}`, {
            method: 'PUT',
            token,
            body: JSON.stringify(input),
          });
          setData((prev) => ({
            ...prev,
            subjects: prev.subjects.map((s) => (s.id === input.id ? updated : s)),
          }));
          notify('Matière mise à jour.');
        } else {
          const created = await apiRequest<Subject>('/admin/subjects', {
            method: 'POST',
            token,
            body: JSON.stringify(input),
          });
          setData((prev) => ({ ...prev, subjects: [...prev.subjects, created] }));
          notify('Matière ajoutée au catalogue.');
        }
      } catch (err) {
        handleApiError(err, "Erreur lors de l'enregistrement de la matière.");
      }
    },
    [token, notify, handleApiError]
  );

  const deleteSubject = useCallback(
    async (id: string) => {
      try {
        await apiRequest<void>(`/admin/subjects/${id}`, { method: 'DELETE', token });
        setData((prev) => ({ ...prev, subjects: prev.subjects.filter((s) => s.id !== id) }));
        notify('Matière supprimée.');
      } catch (err) {
        handleApiError(err, 'Impossible de supprimer une matière affectée.');
      }
    },
    [token, notify, handleApiError]
  );

  // ==================== ROOMS ====================

  const saveRoom = useCallback(
    async (input: Omit<Room, 'id'> & { id?: string }) => {
      try {
        if (input.id) {
          const updated = await apiRequest<Room>(`/admin/rooms/${input.id}`, {
            method: 'PUT',
            token,
            body: JSON.stringify(input),
          });
          setData((prev) => ({
            ...prev,
            rooms: prev.rooms.map((r) => (r.id === input.id ? updated : r)),
          }));
          notify('Salle mise à jour.');
        } else {
          const created = await apiRequest<Room>('/admin/rooms', {
            method: 'POST',
            token,
            body: JSON.stringify(input),
          });
          setData((prev) => ({ ...prev, rooms: [...prev.rooms, created] }));
          notify('Salle ajoutée.');
        }
      } catch (err) {
        handleApiError(err, "Erreur lors de l'enregistrement de la salle.");
      }
    },
    [token, notify, handleApiError]
  );

  const deleteRoom = useCallback(
    async (id: string) => {
      try {
        await apiRequest<void>(`/admin/rooms/${id}`, { method: 'DELETE', token });
        setData((prev) => ({ ...prev, rooms: prev.rooms.filter((r) => r.id !== id) }));
        notify('Salle supprimée.');
      } catch (err) {
        handleApiError(err, 'Impossible de supprimer une salle utilisée dans des séances.');
      }
    },
    [token, notify, handleApiError]
  );

  // ==================== ASSIGNMENTS ====================

  const saveAssignment = useCallback(
    async (input: Omit<Assignment, 'id'> & { id?: string }) => {
      try {
        if (input.id) {
          const updated = await apiRequest<Assignment>(`/admin/assignments/${input.id}`, {
            method: 'PUT',
            token,
            body: JSON.stringify(input),
          });
          setData((prev) => ({
            ...prev,
            assignments: prev.assignments.map((a) => (a.id === input.id ? updated : a)),
          }));
          addActivity(
            'Affectation pédagogique mise à jour',
            `${input.teacherName} → ${input.subjectName} (${input.className})`
          );
          notify('Affectation mise à jour.');
        } else {
          const created = await apiRequest<Assignment>('/admin/assignments', {
            method: 'POST',
            token,
            body: JSON.stringify(input),
          });
          setData((prev) => ({ ...prev, assignments: [created, ...prev.assignments] }));
          addActivity(
            'Nouvelle affectation pédagogique',
            `${input.teacherName} → ${input.subjectName} (${input.className})`
          );
          notify('Affectation créée.');
        }
      } catch (err) {
        handleApiError(err, "Erreur lors de l'enregistrement de l'affectation.");
      }
    },
    [token, addActivity, notify, handleApiError]
  );

  const deleteAssignment = useCallback(
    async (id: string) => {
      try {
        await apiRequest<void>(`/admin/assignments/${id}`, { method: 'DELETE', token });
        setData((prev) => ({
          ...prev,
          assignments: prev.assignments.filter((a) => a.id !== id),
        }));
        notify('Affectation supprimée.');
      } catch (err) {
        handleApiError(err, 'Impossible de supprimer une affectation utilisée dans des séances.');
      }
    },
    [token, notify, handleApiError]
  );

  // ==================== ENROLLMENTS ====================

  const createEnrollment = useCallback(
    async (input: {
      studentName: string;
      requestedClass: string;
      birthDate: string;
      guardianContact: string;
      notes: string;
    }) => {
      try {
        const created = await apiRequest<Enrollment>('/admin/enrollments', {
          method: 'POST',
          token,
          body: JSON.stringify(input),
        });
        addActivity('Nouvelle inscription', `${input.studentName} • ${input.requestedClass}`);
        await reloadData();
        notify(`Dossier ${created.dossierNumber} enregistré.`);
      } catch (err) {
        handleApiError(err, "Erreur lors de la création de l'inscription.");
      }
    },
    [token, addActivity, reloadData, notify, handleApiError]
  );

  const validateEnrollment = useCallback(
    async (id: string) => {
      try {
        const updated = await apiRequest<Enrollment>(`/admin/enrollments/${id}/status`, {
          method: 'PATCH',
          token,
          body: JSON.stringify({ status: 'ACTIVE' }),
        });
        addActivity(
          "Demande d'inscription validée",
          `${updated.studentName} • ${updated.requestedClass}`
        );
        await reloadData();
        notify(`Inscription de ${updated.studentName} validée.`);
      } catch (err) {
        handleApiError(err, "Erreur lors de la validation de l'inscription.");
      }
    },
    [token, addActivity, reloadData, notify, handleApiError]
  );

  const rejectEnrollment = useCallback(
    async (id: string) => {
      try {
        await apiRequest<Enrollment>(`/admin/enrollments/${id}/status`, {
          method: 'PATCH',
          token,
          body: JSON.stringify({ status: 'ANNULEE' }),
        });
        await reloadData();
        notify('Dossier refusé.');
      } catch (err) {
        handleApiError(err, "Erreur lors du refus de l'inscription.");
      }
    },
    [token, reloadData, notify, handleApiError]
  );

  const deleteEnrollment = useCallback(
    async (id: string) => {
      try {
        await apiRequest<void>(`/admin/enrollments/${id}`, { method: 'DELETE', token });
        await reloadData();
        notify("Dossier d'inscription supprimé.");
      } catch (err) {
        handleApiError(err, 'Erreur lors de la suppression du dossier.');
      }
    },
    [token, reloadData, notify, handleApiError]
  );

  // ==================== TIMETABLE ====================

  const saveSession = useCallback(
    async (input: Omit<TimetableSession, 'id'> & { id?: string }) => {
      try {
        if (input.id) {
          const updated = await apiRequest<TimetableSession>(`/admin/timetable/${input.id}`, {
            method: 'PUT',
            token,
            body: JSON.stringify(input),
          });
          setData((prev) => ({
            ...prev,
            timetable: prev.timetable.map((s) => (s.id === input.id ? updated : s)),
          }));
          notify('Séance mise à jour.');
        } else {
          const created = await apiRequest<TimetableSession>('/admin/timetable', {
            method: 'POST',
            token,
            body: JSON.stringify(input),
          });
          setData((prev) => ({
            ...prev,
            timetable: [...prev.timetable, created],
          }));
          notify('Séance planifiée.');
        }
      } catch (err) {
        handleApiError(err, 'Conflit ou erreur lors de la planification.');
      }
    },
    [token, notify, handleApiError]
  );

  const deleteSession = useCallback(
    async (id: string) => {
      try {
        await apiRequest<void>(`/admin/timetable/${id}`, { method: 'DELETE', token });
        setData((prev) => ({
          ...prev,
          timetable: prev.timetable.filter((s) => s.id !== id),
        }));
        notify("Séance retirée de l'emploi du temps.");
      } catch (err) {
        handleApiError(err, 'Erreur lors de la suppression de la séance.');
      }
    },
    [token, notify, handleApiError]
  );

  const currentSchoolYear = useMemo(
    () => data.schoolYears.find((y) => y.isCurrent) ?? data.schoolYears[0] ?? FALLBACK_YEAR,
    [data.schoolYears]
  );

  const currentPeriod = useMemo(
    () => data.periods.find((p) => p.isCurrent) ?? data.periods[0] ?? FALLBACK_PERIOD,
    [data.periods]
  );

  const pendingEnrollmentsCount = useMemo(
    () => data.enrollments.filter((e) => e.status === 'En attente').length,
    [data.enrollments]
  );

  const value = useMemo<SchoolDataContextValue>(
    () => ({
      data,
      isLoading,
      currentSchoolYear,
      currentPeriod,
      pendingEnrollmentsCount,
      toast,
      dismissToast,
      notify,
      addActivity,
      reloadData,
      setCurrentSchoolYear,
      setCurrentPeriod,
      saveUser,
      updateUserStatus,
      deleteUser,
      saveStudent,
      deleteStudent,
      quickEnroll,
      saveTeacher,
      deleteTeacher,
      saveTrack,
      deleteTrack,
      saveLevel,
      deleteLevel,
      saveClass,
      deleteClass,
      saveSubject,
      deleteSubject,
      saveRoom,
      deleteRoom,
      saveAssignment,
      deleteAssignment,
      createEnrollment,
      validateEnrollment,
      rejectEnrollment,
      deleteEnrollment,
      saveSession,
      deleteSession,
    }),
    [
      data,
      isLoading,
      currentSchoolYear,
      currentPeriod,
      pendingEnrollmentsCount,
      toast,
      dismissToast,
      notify,
      addActivity,
      reloadData,
      setCurrentSchoolYear,
      setCurrentPeriod,
      saveUser,
      updateUserStatus,
      deleteUser,
      saveStudent,
      deleteStudent,
      quickEnroll,
      saveTeacher,
      deleteTeacher,
      saveTrack,
      deleteTrack,
      saveLevel,
      deleteLevel,
      saveClass,
      deleteClass,
      saveSubject,
      deleteSubject,
      saveRoom,
      deleteRoom,
      saveAssignment,
      deleteAssignment,
      createEnrollment,
      validateEnrollment,
      rejectEnrollment,
      deleteEnrollment,
      saveSession,
      deleteSession,
    ]
  );

  return <SchoolDataContext.Provider value={value}>{children}</SchoolDataContext.Provider>;
}

export function useSchoolData(): SchoolDataContextValue {
  const ctx = useContext(SchoolDataContext);
  if (!ctx) {
    throw new Error('useSchoolData doit être utilisé à l’intérieur de <SchoolDataProvider>.');
  }
  return ctx;
}
