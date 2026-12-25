import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AffectationsPage } from '@/pages/admin/AffectationsPage';
import { ClassesPage } from '@/pages/admin/ClassesPage';
import { ElevesPage } from '@/pages/admin/ElevesPage';
import { EmploiDuTempsPage } from '@/pages/admin/EmploiDuTempsPage';
import { EnseignantsPage } from '@/pages/admin/EnseignantsPage';
import { FilieresPage } from '@/pages/admin/FilieresPage';
import { InscriptionsPage } from '@/pages/admin/InscriptionsPage';
import { MatieresPage } from '@/pages/admin/MatieresPage';
import { NiveauxPage } from '@/pages/admin/NiveauxPage';
import { SallesPage } from '@/pages/admin/SallesPage';
import { UtilisateursPage } from '@/pages/admin/UtilisateursPage';
import { ConfirmationPage } from '@/pages/auth/ConfirmationPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { ProfilePage } from '@/pages/auth/ProfilePage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { ProtectedRoute } from './ProtectedRoute';
import { getNavItemByPath, ROLE_CONFIGS } from './routeConfig';

const STATIC_TITLES: Record<string, string> = {
  '/login': 'Connexion — EduGestion',
  '/register': 'Inscription — EduGestion',
  '/confirmation': "Confirmation d'inscription — EduGestion",
  '/forgot-password': 'Mot de passe oublié — EduGestion',
  '/reset-password': 'Réinitialisation du mot de passe — EduGestion',
};

function DocumentTitleSync() {
  const { pathname } = useLocation();
  const { navRole } = useAuth();

  useEffect(() => {
    if (STATIC_TITLES[pathname]) {
      document.title = STATIC_TITLES[pathname];
      return;
    }
    const navItem = getNavItemByPath(navRole, pathname);
    document.title = navItem
      ? `${navItem.label} — EduGestion`
      : 'EduGestion — Administration scolaire';
  }, [pathname, navRole]);

  return null;
}

function HomeRedirect() {
  const { isAuthenticated, navRole } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={ROLE_CONFIGS[navRole].defaultPath} replace />;
}

export function AppRouter() {
  return (
    <>
      <DocumentTitleSync />
      <Routes>
        <Route path="/" element={<HomeRedirect />} />

        {/* Auth & service views */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/confirmation" element={<ConfirmationPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* Authenticated Admin workspace */}
        <Route
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/utilisateurs" element={<UtilisateursPage />} />
          <Route path="/admin/eleves" element={<ElevesPage />} />
          <Route path="/admin/enseignants" element={<EnseignantsPage />} />
          <Route path="/admin/niveaux" element={<NiveauxPage />} />
          <Route path="/admin/filieres" element={<FilieresPage />} />
          <Route path="/admin/classes" element={<ClassesPage />} />
          <Route path="/admin/matieres" element={<MatieresPage />} />
          <Route path="/admin/inscriptions" element={<InscriptionsPage />} />
          <Route path="/admin/affectations" element={<AffectationsPage />} />
          <Route path="/admin/salles" element={<SallesPage />} />
          <Route path="/admin/emploi-du-temps" element={<EmploiDuTempsPage />} />
        </Route>

        {/* Shared authenticated profile */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/profil" element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}
