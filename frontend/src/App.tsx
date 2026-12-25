import { HashRouter } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { NavProvider } from '@/context/NavContext';
import { SchoolDataProvider } from '@/context/SchoolDataContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AppRouter } from '@/routes/AppRouter';
import { ApiUnavailableToast } from '@/components/shared/ApiUnavailableToast';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NavProvider>
          <SchoolDataProvider>
            <HashRouter>
              <AppRouter />
            </HashRouter>
            <ApiUnavailableToast />
          </SchoolDataProvider>
        </NavProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
