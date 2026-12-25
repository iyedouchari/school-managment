import { Link, Outlet, useLocation } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';

export function AuthLayout() {
  const { isDark, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const isRegister = pathname === '/register';

  return (
    <div className="min-h-screen flex flex-col justify-between p-gutter-lg bg-light-surface-container-low text-light-on-surface dark:bg-dark-surface dark:text-dark-on-surface font-body antialiased transition-colors duration-150">
      <header className="flex items-center justify-between max-w-6xl w-full mx-auto">
        <Link
          to="/login"
          className="flex items-center gap-gutter-sm whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface-container-low dark:focus-visible:ring-offset-dark-surface"
        >
          <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              school
            </span>
          </div>
          <span className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            EduGestion
          </span>
        </Link>

        <button
          id="theme-toggle"
          type="button"
          onClick={toggleTheme}
          aria-label="Basculer le thème clair/sombre"
          className="inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {isDark ? 'light_mode' : 'dark_mode'}
          </span>
        </button>
      </header>

      <main
        className={`flex-1 flex items-center justify-center ${
          isRegister ? 'py-gutter-lg' : 'py-gutter-xl'
        }`}
      >
        <Outlet />
      </main>

      <footer className="flex flex-col items-center text-center">
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          EduGestion • Lycée • Année scolaire 2026–2027
        </p>
      </footer>
    </div>
  );
}
