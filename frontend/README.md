# EduGestion — Frontend (`frontend/`)

Unified React 19 + TypeScript + Vite + Tailwind CSS v4 frontend built for **EduGestion (Lycée)**, organized around the **Person 1 — Frontend** deliverables:

1. Initialize React and design system
2. Authentication interfaces
3. Shared components and layouts
4. Administrator dashboard
5. User and academic management
6. Enrollments and assignments
7. Timetable interfaces

---

## 1. Project Structure

```text
frontend/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .env.example
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── api/
    │   ├── client.ts             # REST API client (VITE_API_BASE_URL + Bearer token support)
    │   ├── seedData.ts           # Initial demo data, days/slots, enrollment history
    │   ├── storage.ts            # localStorage persistence & formatting helpers
    │   └── types.ts              # AppData & ActivityItem types
    ├── components/
    │   └── shared/
    │       ├── ConfirmDialog.tsx # Reusable confirmation modal
    │       ├── DataTable.tsx     # Generic typed table with empty state
    │       ├── LogoutModal.tsx   # Logout confirmation modal
    │       ├── Navbar.tsx        # Top bar (breadcrumb, school year/period, theme, notifications, profile)
    │       ├── NavIcon.tsx       # Icon mapper
    │       ├── SearchBar.tsx     # Search input with clear button and filter slot
    │       ├── Sidebar.tsx       # Collapsible desktop sidebar + mobile drawer
    │       ├── ui.tsx            # Button, Card, Modal, FormField, StatusBadge, PageHeader, EmptyState, ToastBanner
    │       └── index.ts
    ├── context/
    │   ├── AuthContext.tsx       # Session, login/register/activation/resetPassword, logout
    │   ├── NavContext.tsx        # Sidebar collapse, mobile drawer, logout modal, notifications
    │   ├── SchoolDataContext.tsx # Centralized CRUD state & localStorage persistence
    │   └── ThemeContext.tsx      # Light/dark theme toggle
    ├── features/
    │   ├── auth/                 # authService.ts, types.ts
    │   ├── utilisateur/          # UserFormModal.tsx, types.ts
    │   ├── eleve/                # StudentFormModal.tsx, StudentDetailModal.tsx, types.ts
    │   ├── enseignant/           # TeacherFormModal.tsx, types.ts
    │   ├── niveau/               # LevelFormModal.tsx, types.ts
    │   ├── filiere/              # TrackFormModal.tsx, types.ts
    │   ├── classe/               # ClassFormModal.tsx, types.ts
    │   ├── matiere/              # SubjectFormModal.tsx, types.ts
    │   ├── salle/                # RoomFormModal.tsx, types.ts
    │   ├── anneeScolaire/        # SchoolYearSelector.tsx, types.ts
    │   ├── periode/              # PeriodSelector.tsx, types.ts
    │   ├── inscription/          # EnrollmentFormModal.tsx, EnrollmentDetailModal.tsx, types.ts
    │   ├── affectation/          # AssignmentFormModal.tsx, types.ts
    │   └── emploiDuTemps/        # TimetableSessionModal.tsx, types.ts
    ├── layouts/
    │   ├── AuthLayout.tsx        # Centered layout for login, registration, recovery & error screens
    │   └── DashboardLayout.tsx   # Authenticated shell combining Sidebar, Navbar, modals & ToastBanner
    ├── pages/
    │   ├── admin/                # 12 Admin dashboard & management pages
    │   │   ├── AdminDashboard.tsx
    │   │   ├── UtilisateursPage.tsx
    │   │   ├── ElevesPage.tsx
    │   │   ├── EnseignantsPage.tsx
    │   │   ├── NiveauxPage.tsx
    │   │   ├── FilieresPage.tsx
    │   │   ├── ClassesPage.tsx
    │   │   ├── MatieresPage.tsx
    │   │   ├── InscriptionsPage.tsx
    │   │   ├── AffectationsPage.tsx
    │   │   ├── SallesPage.tsx
    │   │   └── EmploiDuTempsPage.tsx
    │   └── auth/                 # Authentication, profile & service status pages
    │       ├── LoginPage.tsx
    │       ├── RegisterPage.tsx
    │       ├── ConfirmationPage.tsx
    │       ├── ActivationPage.tsx
    │       ├── ForgotPasswordPage.tsx
    │       ├── ResetPasswordPage.tsx
    │       ├── ProfilePage.tsx
    │       └── ServiceUnavailablePage.tsx
    └── routes/
        ├── AppRouter.tsx         # Route definitions & document title synchronization
        ├── ProtectedRoute.tsx    # Auth & role-based route guard
        └── routeConfig.ts        # Navigation items, paths & notifications
```

---

## 2. Setup & Commands

```powershell
cd frontend
cp .env.example .env   # Optional: configure VITE_API_BASE_URL
npm install
npm run dev            # Starts Vite dev server on http://localhost:3000
npm run lint           # Runs tsc --noEmit
npm run build          # Builds production bundle into dist/
```
