import { LogOut, PanelLeftClose, PanelLeftOpen, RotateCcw, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { NavRole } from '@/features/auth/types';
import { ROLE_CONFIGS, type NavItem } from '@/routes/routeConfig';
import { NavIcon } from './NavIcon';

export interface SidebarProps {
  role: NavRole;
  activePath: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenLogout: () => void;
  onResetDemo?: () => void;
  pendingEnrollmentsCount?: number;
  className?: string;
}

export function Sidebar({
  role,
  activePath,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenLogout,
  onResetDemo,
  pendingEnrollmentsCount = 0,
  className = '',
}: SidebarProps) {
  const cfg = ROLE_CONFIGS[role];

  // Group navigation items sequentially while keeping insertion order
  const groups: { title: string; items: NavItem[] }[] = [];
  for (const item of cfg.items) {
    const groupTitle = item.group ?? cfg.section;
    const existing = groups.find((g) => g.title === groupTitle);
    if (existing) {
      existing.items.push(item);
    } else {
      groups.push({ title: groupTitle, items: [item] });
    }
  }

  const sidebarContent = (isCollapsed: boolean, isMobileDrawer = false) => (
    <aside
      data-component-id="shared-sidebar"
      aria-label="Barre latérale de navigation"
      className={`${
        isCollapsed && !isMobileDrawer ? 'w-[72px]' : 'w-[260px]'
      } shrink-0 h-full border-r border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container-low flex flex-col justify-between transition-colors duration-state-change ${className}`}
    >
      <div className="flex flex-col min-h-0 flex-1">
        <div
          className={`h-16 px-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center shrink-0 ${
            isCollapsed && !isMobileDrawer ? 'justify-center' : 'justify-between gap-2'
          }`}
        >
          {(!isCollapsed || isMobileDrawer) && (
            <Link
              to={cfg.defaultPath}
              onClick={onCloseMobile}
              className="flex items-center gap-2.5 overflow-hidden min-w-0"
            >
              <div className="w-8 h-8 rounded-lg bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
                <NavIcon name="school" size={18} />
              </div>
              <span className="font-headline text-[19px] tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap truncate">
                EduGestion
              </span>
            </Link>
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Fermer le menu latéral"
              className="p-2 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change cursor-pointer"
            >
              <X size={18} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={isCollapsed ? 'Développer le menu latéral' : 'Réduire le menu latéral'}
              aria-label={isCollapsed ? 'Développer le menu latéral' : 'Réduire le menu latéral'}
              aria-expanded={!isCollapsed}
              className="p-2 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change cursor-pointer"
            >
              {isCollapsed ? (
                <PanelLeftOpen size={18} aria-hidden="true" />
              ) : (
                <PanelLeftClose size={18} aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        <nav
          className="p-3 flex-1 overflow-y-auto flex flex-col gap-4"
          aria-label="Navigation principale"
        >
          {groups.map((group) => (
            <div key={group.title} className="flex flex-col gap-1">
              {(!isCollapsed || isMobileDrawer) && (
                <p className="px-3 pb-1 font-label text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {group.title}
                </p>
              )}

              {group.items.map((item) => {
                const isActive = activePath === item.path;
                const showPendingBadge =
                  item.id === 'inscriptions' && pendingEnrollmentsCount > 0;

                const linkClass = isActive
                  ? 'bg-light-primary/10 text-light-primary dark:bg-dark-primary/15 dark:text-dark-primary font-label text-label-lg'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface font-body text-body-md';

                return (
                  <Link
                    key={`${role}-${item.id}`}
                    to={item.path}
                    title={isCollapsed && !isMobileDrawer ? item.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={onCloseMobile}
                    className={`flex items-center ${
                      isCollapsed && !isMobileDrawer
                        ? 'justify-center px-0'
                        : 'justify-between gap-2 px-3'
                    } py-2 rounded-lg whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 ${linkClass}`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <NavIcon name={item.icon} size={18} className="shrink-0" />
                      {(!isCollapsed || isMobileDrawer) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>
                    {(!isCollapsed || isMobileDrawer) && showPendingBadge ? (
                      <span className="font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-full bg-light-tertiary-container text-light-on-tertiary-container dark:bg-dark-tertiary-container dark:text-dark-on-tertiary-container">
                        {pendingEnrollmentsCount}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <div className="p-3 border-t border-light-outline-variant dark:border-dark-outline-variant shrink-0 flex flex-col gap-1">
        {onResetDemo && role === 'admin' && (
          <button
            type="button"
            onClick={onResetDemo}
            title={isCollapsed && !isMobileDrawer ? 'Actualiser les données' : undefined}
            className={`w-full flex items-center ${
              isCollapsed && !isMobileDrawer ? 'justify-center px-0' : 'gap-2.5 px-3'
            } py-2 rounded-lg font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer`}
          >
            <RotateCcw size={16} className="shrink-0" aria-hidden="true" />
            {(!isCollapsed || isMobileDrawer) && <span>Actualiser les données</span>}
          </button>
        )}

        <button
          type="button"
          onClick={onOpenLogout}
          title={isCollapsed && !isMobileDrawer ? 'Déconnexion' : undefined}
          className={`w-full flex items-center ${
            isCollapsed && !isMobileDrawer ? 'justify-center px-0' : 'gap-2.5 px-3'
          } py-2 rounded-lg text-light-error dark:text-dark-error hover:bg-light-error-container/50 dark:hover:bg-dark-error-container/30 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2`}
        >
          <LogOut size={18} className="shrink-0" aria-hidden="true" />
          {(!isCollapsed || isMobileDrawer) && <span>Déconnexion</span>}
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen shrink-0">
        {sidebarContent(collapsed, false)}
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navigation"
        >
          <div
            className="fixed inset-0 bg-light-on-surface/50 dark:bg-black/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full max-w-[85vw] shadow-xl">
            {sidebarContent(false, true)}
          </div>
        </div>
      )}
    </>
  );
}
