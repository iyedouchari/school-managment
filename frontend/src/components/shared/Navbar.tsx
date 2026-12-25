import { useEffect, useRef, useState } from 'react';
import { Bell, Check, Menu, Moon, Sun } from 'lucide-react';
import type { NavRole } from '@/features/auth/types';
import { ROLE_CONFIGS, SCHOOL_NAME, type NotificationItem } from '@/routes/routeConfig';

export interface NavbarProps {
  role: NavRole;
  title?: string;
  schoolName?: string;
  schoolYearLabel?: string;
  periodLabel?: string;
  userName?: string;
  userRoleLabel?: string;
  userInitials?: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
  onOpenProfile: () => void;
  onSwitchRole?: (role: NavRole) => void;
  className?: string;
}

export function Navbar({
  role,
  title,
  schoolName = SCHOOL_NAME,
  schoolYearLabel,
  periodLabel,
  userName,
  userRoleLabel,
  userInitials,
  isDark,
  onToggleTheme,
  onOpenMobileMenu,
  notifications,
  onMarkAllRead,
  onMarkRead,
  onOpenProfile,
  onSwitchRole,
  className = '',
}: NavbarProps) {
  const cfg = ROLE_CONFIGS[role];
  const displayTitle = title ?? cfg.defaultTitle;
  const displayName = userName ?? cfg.name;
  const displayRoleLabel = userRoleLabel ?? cfg.roleLabel;
  const displayInitials = userInitials ?? cfg.initials;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [notifOpen]);

  return (
    <header
      data-component-id="shared-navbar"
      className={`sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-light-outline-variant bg-light-surface-container-lowest/95 dark:border-dark-outline-variant dark:bg-dark-surface-container-low/95 backdrop-blur flex items-center justify-between gap-4 transition-colors duration-state-change ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Ouvrir le menu latéral"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change shrink-0 cursor-pointer"
        >
          <Menu size={20} aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="hidden sm:inline font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap shrink-0">
            {schoolName}
          </span>
          <span
            className="hidden sm:inline text-light-outline-variant dark:text-dark-outline-variant shrink-0"
            aria-hidden="true"
          >
            /
          </span>
          <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
            {displayTitle}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {(schoolYearLabel || periodLabel) && (
          <span className="hidden xl:inline-flex items-center px-2.5 py-1 rounded bg-light-primary/10 text-light-primary dark:bg-dark-primary/15 dark:text-dark-primary font-mono text-label-sm whitespace-nowrap shrink-0">
            {[schoolYearLabel, periodLabel].filter(Boolean).join(' • ')}
          </span>
        )}

        {onSwitchRole ? (
          <div
            className="hidden md:flex items-center gap-0.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container p-0.5"
            role="group"
            aria-label="Basculer d'espace rôle"
          >
            {(['admin', 'teacher', 'student'] as NavRole[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onSwitchRole(r)}
                className={`px-2.5 py-1 rounded font-label text-label-sm whitespace-nowrap transition-colors duration-state-change cursor-pointer ${
                  role === r
                    ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
                }`}
              >
                {ROLE_CONFIGS[r].label}
              </button>
            ))}
          </div>
        ) : (
          <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded bg-light-surface-container-high text-light-on-surface-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant font-label text-label-sm whitespace-nowrap shrink-0">
            {cfg.badge}
          </span>
        )}

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Activer le thème clair' : 'Activer le thème sombre'}
          title={isDark ? 'Activer le thème clair' : 'Activer le thème sombre'}
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} non lues)` : ''}`}
            aria-expanded={notifOpen}
            aria-haspopup="menu"
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <Bell size={18} aria-hidden="true" />
            {unreadCount > 0 && (
              <span
                className="absolute top-2 right-2 w-2 h-2 rounded-full bg-light-secondary dark:bg-dark-secondary"
                aria-hidden="true"
              />
            )}
          </button>

          {notifOpen && (
            <div
              role="menu"
              aria-label="Liste des notifications"
              className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container p-4 z-40 shadow-lg flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Notifications
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-label text-label-sm text-light-primary dark:text-dark-primary tabular-nums whitespace-nowrap">
                    {unreadCount} non {unreadCount > 1 ? 'lues' : 'lue'}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      title="Tout marquer comme lu"
                      aria-label="Tout marquer comme lu"
                      className="p-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
                    >
                      <Check size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {notifications.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-2">
                  Aucune notification pour le moment.
                </p>
              ) : (
                <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                  {notifications.map((notif) => (
                    <button
                      key={notif.id}
                      type="button"
                      role="menuitem"
                      onClick={() => onMarkRead(notif.id)}
                      className={`text-left py-2.5 first:pt-1 last:pb-1 flex flex-col gap-1 transition-colors cursor-pointer ${
                        notif.read ? 'opacity-65' : ''
                      }`}
                    >
                      <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                        {notif.message}
                      </p>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {notif.timestamp}
                        {!notif.read ? ' · Non lue' : ' · Lue'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenProfile}
          className="flex items-center gap-2.5 pl-2 sm:pl-3 border-l border-light-outline-variant dark:border-dark-outline-variant text-left hover:opacity-85 transition-opacity shrink-0 cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-label={`Ouvrir le profil de ${displayName}`}
        >
          <div className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-label text-label-md shrink-0">
            {displayInitials}
          </div>
          <div className="hidden sm:flex flex-col min-w-0">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              {displayName}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap truncate max-w-[160px]">
              {displayRoleLabel}
            </span>
          </div>
        </button>
      </div>
    </header>
  );
}
