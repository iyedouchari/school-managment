import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LogoutModal,
  Navbar,
  Sidebar,
  ToastBanner,
} from '@/components/shared';
import { useAuth } from '@/context/AuthContext';
import { useNav } from '@/context/NavContext';
import { useSchoolData } from '@/context/SchoolDataContext';
import { useTheme } from '@/context/ThemeContext';
import { getNavItemByPath, ROLE_CONFIGS, SCHOOL_NAME } from '@/routes/routeConfig';

export function DashboardLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, navRole, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const {
    sidebarCollapsed,
    toggleSidebarCollapsed,
    mobileDrawerOpen,
    setMobileDrawerOpen,
    logoutModalOpen,
    openLogoutModal,
    closeLogoutModal,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    resetNotifications,
  } = useNav();
  const {
    currentSchoolYear,
    currentPeriod,
    pendingEnrollmentsCount,
    toast,
    dismissToast,
    reloadData,
    notify,
  } = useSchoolData();

  const activeItem = getNavItemByPath(navRole, pathname);
  const cfg = ROLE_CONFIGS[navRole];
  const displayTitle = activeItem
    ? `${activeItem.label} — ${cfg.label}`
    : cfg.defaultTitle;

  const userFullName = `${user.firstName} ${user.lastName}`;
  const userInitials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();

  const handleConfirmLogout = () => {
    closeLogoutModal();
    resetNotifications();
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-light-surface-container-low text-light-on-surface dark:bg-dark-surface dark:text-dark-on-surface">
      <Sidebar
        role={navRole}
        activePath={pathname}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapsed}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        onOpenLogout={openLogoutModal}
        onResetDemo={() => {
          void reloadData().then(() => notify('Données actualisées depuis Oracle.'));
        }}
        pendingEnrollmentsCount={pendingEnrollmentsCount}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar
          role={navRole}
          title={displayTitle}
          schoolName={SCHOOL_NAME}
          schoolYearLabel={currentSchoolYear.label}
          periodLabel={currentPeriod.label}
          userName={userFullName}
          userRoleLabel={user.roleLabel}
          userInitials={userInitials || cfg.initials}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenMobileMenu={() => setMobileDrawerOpen(true)}
          notifications={notifications}
          onMarkAllRead={markAllNotificationsRead}
          onMarkRead={markNotificationRead}
          onOpenProfile={() => navigate('/profil')}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto flex flex-col gap-6">
          <Outlet />
        </main>
      </div>

      <LogoutModal
        open={logoutModalOpen}
        onCancel={closeLogoutModal}
        onConfirm={handleConfirmLogout}
      />

      <ToastBanner message={toast} onDismiss={dismissToast} />
    </div>
  );
}
