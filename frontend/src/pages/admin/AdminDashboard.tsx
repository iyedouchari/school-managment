import React, { useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  DoorOpen,
  FileSpreadsheet,
  Presentation,
  UserPlus,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ENROLLMENT_HISTORY } from '@/api/seedData';
import {
  Button,
  Card,
  FormField,
  INPUT_CLASS,
  Modal,
  PageHeader,
  SELECT_CLASS,
} from '@/components/shared';
import { useSchoolData } from '@/context/SchoolDataContext';
import { SchoolYearSelector } from '@/features/anneeScolaire/SchoolYearSelector';
import { PeriodSelector } from '@/features/periode/PeriodSelector';

export function AdminDashboard() {
  const navigate = useNavigate();
  const {
    data,
    currentSchoolYear,
    currentPeriod,
    setCurrentSchoolYear,
    setCurrentPeriod,
    quickEnroll,
    notify,
    addActivity,
  } = useSchoolData();

  const [bulletinsOpen, setBulletinsOpen] = useState(false);
  const [bulletinClass, setBulletinClass] = useState('Toutes les classes');
  const [bulletinTerm, setBulletinTerm] = useState(currentPeriod.label);

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrollName, setEnrollName] = useState('');
  const [enrollClass, setEnrollClass] = useState(data.classes[0]?.name ?? 'Seconde G4');
  const [enrollBirth, setEnrollBirth] = useState('15/06/2010');

  const totalStudents = data.students.length;
  const totalTeachers = data.teachers.length;
  const totalClasses = data.classes.length;
  const totalSubjects = data.subjects.length;

  const levelBarColors = [
    'bg-light-primary dark:bg-dark-primary',
    'bg-light-secondary dark:bg-dark-secondary',
    'bg-light-primary-container dark:bg-dark-primary-container',
  ];

  const upcomingSessions = [
    { time: '10:30', label: 'Terminale S1 • Mathématiques', room: 'Salle B204' },
    { time: '10:30', label: '1ère ES2 • Histoire-Géo', room: 'Salle A108' },
    { time: '14:00', label: '2nde A • Physique-Chimie', room: 'Labo C102' },
  ];

  const handleGenerateBulletins = (e: React.FormEvent) => {
    e.preventDefault();
    addActivity('Lot de bulletins publié', `${bulletinClass} • ${bulletinTerm}`);
    notify(`Bulletins générés pour ${bulletinClass} (${bulletinTerm}).`);
    setBulletinsOpen(false);
  };

  const handleSubmitQuickEnroll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollName.trim()) return;
    quickEnroll({
      studentName: enrollName.trim(),
      className: enrollClass,
      birthDate: enrollBirth.trim() || '—',
    });
    setEnrollName('');
    setEnrollOpen(false);
  };

  return (
    <>
      <PageHeader
        title="Tableau de bord de l'établissement"
        subtitle={`Vue globale de la scolarité • Année ${currentSchoolYear.label} • ${currentPeriod.label}`}
        actions={
          <>
            <SchoolYearSelector
              schoolYears={data.schoolYears}
              currentId={currentSchoolYear.id}
              onChange={setCurrentSchoolYear}
            />
            <PeriodSelector
              periods={data.periods}
              currentId={currentPeriod.id}
              onChange={setCurrentPeriod}
            />
            <Button variant="secondary" onClick={() => setBulletinsOpen(true)}>
              <FileSpreadsheet className="w-4 h-4" />
              <span>Générer les bulletins</span>
            </Button>
            <Button variant="primary" onClick={() => setEnrollOpen(true)}>
              <UserPlus className="w-4 h-4" />
              <span>Inscrire un élève</span>
            </Button>
          </>
        }
      />

      {/* 5 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
        <button
          type="button"
          onClick={() => navigate('/admin/eleves')}
          className="text-left h-full cursor-pointer group"
        >
          <Card className="h-full p-4 flex flex-col justify-between gap-2 group-hover:border-light-primary dark:group-hover:border-dark-primary transition-colors">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Élèves
              </span>
              <Users className="w-5 h-5 text-light-primary dark:text-dark-primary" />
            </div>
            <p className="font-headline text-headline-lg tabular-nums">{totalStudents}</p>
            <span className="font-body text-body-sm text-light-secondary dark:text-dark-secondary">
              +34 cette année
            </span>
          </Card>
        </button>

        <button
          type="button"
          onClick={() => navigate('/admin/enseignants')}
          className="text-left h-full cursor-pointer group"
        >
          <Card className="h-full p-4 flex flex-col justify-between gap-2 group-hover:border-light-primary dark:group-hover:border-dark-primary transition-colors">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Enseignants
              </span>
              <Presentation className="w-5 h-5 text-light-primary dark:text-dark-primary" />
            </div>
            <p className="font-headline text-headline-lg tabular-nums">{totalTeachers}</p>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              100 % affectés
            </span>
          </Card>
        </button>

        <button
          type="button"
          onClick={() => navigate('/admin/classes')}
          className="text-left h-full cursor-pointer group"
        >
          <Card className="h-full p-4 flex flex-col justify-between gap-2 group-hover:border-light-primary dark:group-hover:border-dark-primary transition-colors">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Classes
              </span>
              <DoorOpen className="w-5 h-5 text-light-primary dark:text-dark-primary" />
            </div>
            <p className="font-headline text-headline-lg tabular-nums">{totalClasses}</p>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {data.levels.length} niveaux • {data.tracks.length} filières
            </span>
          </Card>
        </button>

        <button
          type="button"
          onClick={() => navigate('/admin/matieres')}
          className="text-left h-full cursor-pointer group"
        >
          <Card className="h-full p-4 flex flex-col justify-between gap-2 group-hover:border-light-primary dark:group-hover:border-dark-primary transition-colors">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Matières
              </span>
              <BookOpen className="w-5 h-5 text-light-primary dark:text-dark-primary" />
            </div>
            <p className="font-headline text-headline-lg tabular-nums">{totalSubjects}</p>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Programme officiel
            </span>
          </Card>
        </button>

        <Card className="h-full p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Taux de présence
            </span>
            <ClipboardCheck className="w-5 h-5 text-light-secondary dark:text-dark-secondary" />
          </div>
          <p className="font-headline text-headline-lg tabular-nums">94,6 %</p>
          <span className="font-body text-body-sm text-light-secondary dark:text-dark-secondary">
            +1,2 % ce mois
          </span>
        </Card>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <Card className="lg:col-span-2 p-6 flex flex-col gap-4">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-lg">Évolution des inscriptions</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Effectifs cumulés de septembre à décembre 2026
              </p>
            </div>
            <span className="font-mono text-mono-md tabular-nums text-light-primary dark:text-dark-primary">
              {totalStudents} élèves
            </span>
          </header>
          <div className="grid grid-cols-4 gap-4 items-end h-44 pt-4">
            {ENROLLMENT_HISTORY.map((item, idx) => {
              const isLast = idx === ENROLLMENT_HISTORY.length - 1;
              const value = isLast ? totalStudents : item.count;
              const barOpacity = isLast
                ? 'bg-light-primary dark:bg-dark-primary'
                : idx === 2
                  ? 'bg-light-primary/75 dark:bg-dark-primary/75'
                  : idx === 1
                    ? 'bg-light-primary/50 dark:bg-dark-primary/50'
                    : 'bg-light-primary/30 dark:bg-dark-primary/30';
              return (
                <div
                  key={item.month}
                  className="flex flex-col items-center gap-1 h-full justify-end"
                >
                  <span
                    className={`font-mono text-body-sm tabular-nums ${
                      isLast
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {value}
                  </span>
                  <div
                    className={`w-full max-w-[56px] rounded-t ${barOpacity} transition-all duration-300`}
                    style={{ height: `${item.pct}%` }}
                  />
                  <span
                    className={`font-label text-label-md ${
                      isLast
                        ? 'text-light-on-surface dark:text-dark-on-surface'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-6 flex flex-col gap-4 justify-between">
          <div className="flex flex-col gap-4">
            <header>
              <h2 className="font-title text-title-lg">Répartition par niveau</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Effectifs par cycle
              </p>
            </header>
            <div className="flex flex-col gap-4">
              {data.levels.slice(0, 3).map((level, idx) => {
                const totalLvlStudents =
                  data.levels.reduce((sum, l) => sum + l.studentCount, 0) || 1;
                const widthPct = Math.round((level.studentCount / totalLvlStudents) * 100);
                return (
                  <div key={level.id} className="flex flex-col gap-1">
                    <div className="flex justify-between text-body-md">
                      <span>
                        {level.name} ({level.classCount} classes)
                      </span>
                      <span className="font-mono tabular-nums">{level.studentCount}</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                      <div
                        className={`h-full rounded-full ${levelBarColors[idx % levelBarColors.length]}`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between text-body-sm">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Absences / Retards (7j)
            </span>
            <span className="font-mono tabular-nums text-light-error dark:text-dark-error">
              38 abs. • 19 ret.
            </span>
          </div>
        </Card>
      </section>

      {/* Recent Activity & Upcoming Sessions */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <Card className="p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg">Activités récentes</h2>
            <button
              type="button"
              onClick={() => navigate('/admin/inscriptions')}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              Voir les inscriptions
            </button>
          </div>
          <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {data.activities.slice(0, 5).map((item) => (
              <li key={item.id} className="py-2.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-body-md font-label truncate">{item.title}</p>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {item.detail}
                  </p>
                </div>
                <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap shrink-0">
                  {item.timestamp}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg">Prochaines séances</h2>
            <button
              type="button"
              onClick={() => navigate('/admin/emploi-du-temps')}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              Ouvrir l&apos;emploi du temps
            </button>
          </div>
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th className="py-2 pr-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Horaire
                  </th>
                  <th className="py-2 px-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Classe &amp; Matière
                  </th>
                  <th className="py-2 pl-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Salle
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {upcomingSessions.map((session) => (
                  <tr key={`${session.time}-${session.label}`}>
                    <td className="py-2.5 pr-3 font-mono text-mono-md tabular-nums">
                      {session.time}
                    </td>
                    <td className="py-2.5 px-3 text-body-md">{session.label}</td>
                    <td className="py-2.5 pl-3 text-body-md">{session.room}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* Generate Bulletins Modal */}
      <Modal
        open={bulletinsOpen}
        title="Générer les bulletins scolaires"
        subtitle="Sélectionnez la classe et le trimestre pour préparer le lot."
        onClose={() => setBulletinsOpen(false)}
      >
        <form onSubmit={handleGenerateBulletins} className="flex flex-col gap-3">
          <FormField label="Périmètre">
            <select
              value={bulletinClass}
              onChange={(e) => setBulletinClass(e.target.value)}
              className={`${SELECT_CLASS} w-full`}
            >
              <option value="Toutes les classes">Toutes les classes</option>
              {data.classes.map((cls) => (
                <option key={cls.id} value={cls.name}>
                  {cls.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Période">
            <select
              value={bulletinTerm}
              onChange={(e) => setBulletinTerm(e.target.value)}
              className={`${SELECT_CLASS} w-full`}
            >
              {data.periods.map((p) => (
                <option key={p.id} value={p.label}>
                  {p.label}
                </option>
              ))}
            </select>
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setBulletinsOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" variant="primary">
              Lancer la génération
            </Button>
          </div>
        </form>
      </Modal>

      {/* Quick Enroll Modal */}
      <Modal
        open={enrollOpen}
        title="Inscrire un élève"
        subtitle="Crée immédiatement le dossier élève et met à jour le tableau de bord."
        onClose={() => setEnrollOpen(false)}
      >
        <form onSubmit={handleSubmitQuickEnroll} className="flex flex-col gap-3">
          <FormField label="Nom et prénom">
            <input
              type="text"
              required
              value={enrollName}
              onChange={(e) => setEnrollName(e.target.value)}
              placeholder="Ex. Sofia Laurent"
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Classe d'affectation">
            <select
              value={enrollClass}
              onChange={(e) => setEnrollClass(e.target.value)}
              className={`${SELECT_CLASS} w-full`}
            >
              {data.classes.map((cls) => (
                <option key={cls.id} value={cls.name}>
                  {cls.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Date de naissance">
            <input
              type="text"
              value={enrollBirth}
              onChange={(e) => setEnrollBirth(e.target.value)}
              placeholder="JJ/MM/AAAA"
              className={INPUT_CLASS}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEnrollOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" variant="primary">
              Inscrire l&apos;élève
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
