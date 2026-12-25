import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { NavRole } from '@/features/auth/types';
import { ROLE_CONFIGS, type NotificationItem } from '@/routes/routeConfig';
import { useAuth } from './AuthContext';

interface NavContextValue {
  role: NavRole;
  sidebarCollapsed: boolean;
  toggleSidebarCollapsed: () => void;
  mobileDrawerOpen: boolean;
  setMobileDrawerOpen: (open: boolean) => void;
  logoutModalOpen: boolean;
  openLogoutModal: () => void;
  closeLogoutModal: () => void;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  unreadCount: number;
  resetNotifications: () => void;
}

const SIDEBAR_STORAGE_KEY = 'edugestion-sidebar-collapsed';

const NavContext = createContext<NavContextValue | null>(null);

export function NavProvider({ children }: { children: ReactNode }) {
  const { navRole } = useAuth();

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [notificationsByRole, setNotificationsByRole] = useState<Record<NavRole, NotificationItem[]>>({
    admin: ROLE_CONFIGS.admin.notifications,
    teacher: ROLE_CONFIGS.teacher.notifications,
    student: ROLE_CONFIGS.student.notifications,
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(sidebarCollapsed));
    } catch {
      // Ignore storage quota issues
    }
  }, [sidebarCollapsed]);

  const toggleSidebarCollapsed = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const openLogoutModal = useCallback(() => setLogoutModalOpen(true), []);
  const closeLogoutModal = useCallback(() => setLogoutModalOpen(false), []);

  const markNotificationRead = useCallback(
    (id: string) => {
      setNotificationsByRole((prev) => ({
        ...prev,
        [navRole]: prev[navRole].map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    },
    [navRole]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotificationsByRole((prev) => ({
      ...prev,
      [navRole]: prev[navRole].map((n) => ({ ...n, read: true })),
    }));
  }, [navRole]);

  const resetNotifications = useCallback(() => {
    setLogoutModalOpen(false);
    setMobileDrawerOpen(false);
    setNotificationsByRole({
      admin: ROLE_CONFIGS.admin.notifications,
      teacher: ROLE_CONFIGS.teacher.notifications,
      student: ROLE_CONFIGS.student.notifications,
    });
  }, []);

  const notifications = notificationsByRole[navRole];
  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const value = useMemo<NavContextValue>(
    () => ({
      role: navRole,
      sidebarCollapsed,
      toggleSidebarCollapsed,
      mobileDrawerOpen,
      setMobileDrawerOpen,
      logoutModalOpen,
      openLogoutModal,
      closeLogoutModal,
      notifications,
      markNotificationRead,
      markAllNotificationsRead,
      unreadCount,
      resetNotifications,
    }),
    [
      navRole,
      sidebarCollapsed,
      toggleSidebarCollapsed,
      mobileDrawerOpen,
      logoutModalOpen,
      openLogoutModal,
      closeLogoutModal,
      notifications,
      markNotificationRead,
      markAllNotificationsRead,
      unreadCount,
      resetNotifications,
    ]
  );

  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export function useNav(): NavContextValue {
  const ctx = useContext(NavContext);
  if (!ctx) {
    throw new Error('useNav doit être utilisé à l’intérieur de <NavProvider>.');
  }
  return ctx;
}
