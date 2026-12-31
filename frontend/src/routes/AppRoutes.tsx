import { AdminDashboard } from '../pages/admin/AdminDashboard'
import { TeacherDashboard } from '../pages/enseignant/EnseignantDashboard'
import { StudentDashboard } from '../pages/eleve/EleveDashboard'
import { Classes } from '../features/classe/pages/MesClasses'
import { ClassDetail } from '../features/eleve/pages/EleveList'
import { Subjects } from '../features/matiere/pages/MesMatieres'
import { Evaluation } from '../features/evaluation/pages/EvaluationForm'
import { Results } from '../features/note/pages/Notes'
import { Attendance } from '../features/absence/pages/SuiviAbsences'
import { Reports } from '../features/bulletin/pages/GestionBulletins'
import { MyReports } from '../features/bulletin/pages/MesBulletins'
import { Report } from '../features/bulletin/pages/BulletinDetails'
import { Materials } from '../features/ressource/pages/Ressources'
import { MySubjects } from '../features/matiere/pages/MatieresEleve'
import { EvaluationList } from '../features/evaluation/pages/EvaluationList'
import { GestionAbsences } from '../features/absence/pages/GestionAbsences'
import { SaisieNotes } from '../features/note/pages/SaisieNotes'
import { RegistrePresence } from '../features/absence/pages/RegistrePresence'
import { EleveDetails } from '../features/eleve/pages/EleveDetails'
import { Routes, Route, useLocation } from 'react-router-dom'
import { Management, Profile } from '../features/utilisateur/components/Management'
import { useAuth } from '../context/AuthContext'

export const administration = [
  'utilisateurs',
  'eleves',
  'enseignants',
  'annees-scolaires',
  'periodes',
  'niveaux',
  'filieres',
  'classes',
  'matieres',
  'inscriptions',
  'affectations',
  'salles',
  'emploi-du-temps',
] as const

function Account() {
  const { exit } = useAuth()
  return <Profile exit={exit} />
}

import { Requests } from '../features/utilisateur/components/Requests'

export const routes = [
  ['admin/demandes', 32, <Requests />],
  ...administration.map((slug) => [
    'admin/' + slug, 32,
    <Management key={slug} path={slug === 'emploi-du-temps' ? 'seances' : slug} structure={[]} />,
  ] as const),
  ...['admin', 'enseignant', 'eleve'].map((role) => [
    role + '/profil', 32, <Account />,
  ] as const),
  ['admin/notes', 4, <Results />],
  ['admin/notes/:eleveId', 7, <EleveDetails />],
  ['admin/absences', 31, <Attendance />],
  ['admin/bulletins', 12, <Reports />],
  ['admin/bulletins/:id', 8, <Report />],
  ['admin/dashboard', 32, <AdminDashboard />],
  ['enseignant/dashboard', 33, <TeacherDashboard />],
  ['enseignant/mes-classes', 19, <Classes />],
  ['enseignant/mes-classes/:id', 15, <ClassDetail />],
  ['enseignant/mes-matieres', 21, <Subjects />],
  ['enseignant/evaluations', 16, <EvaluationList />],
  ['enseignant/evaluations/nouvelle', 5, <Evaluation />],
  ['enseignant/evaluations/:id/modifier', 24, <Evaluation />],
  ['enseignant/evaluations/:id/notes', 30, <SaisieNotes />],
  ['enseignant/absences', 9, <GestionAbsences />],
  ['enseignant/absences/:seanceId', 28, <RegistrePresence />],
  ['enseignant/ressources', 11, <Materials />],
  ['enseignant/devoirs', 10, <Materials homework />],
  ['eleve/dashboard', 34, <StudentDashboard />],
  ['eleve/matieres', 22, <MySubjects />],
  ['eleve/notes', 23, <Results personal />],
  ['eleve/absences', 17, <Attendance personal />],
  ['eleve/bulletins', 18, <MyReports />],
  ['eleve/bulletins/:id', 6, <Report personal />],
  ['eleve/ressources', 29, <Materials personal />],
  ['eleve/devoirs', 20, <Materials personal homework />],
] as const

export function AppRoutes({ role }: { role: string }) {
  const loc = useLocation()
  return (
    <Routes key={loc.pathname + loc.search}>
      {routes
        .filter(([path]) => path.startsWith(role + '/'))
        .map(([path, , page]) => (
          <Route key={path} path={'/' + path} element={page} />
        ))}
    </Routes>
  )
}
