# SCHOOLJEE — Spring Boot Backend (`backend/`)

Spring Boot 3.4 + Spring Security (JWT + BCrypt) + Spring Data JPA backend targeting **Oracle Database 26ai Free (`FREEPDB1` / `adminschool`)** using Schema V2 (`ddl-auto=validate`).

---

## 1. Architecture & Mapped Tasks

1. **Spring Boot and Oracle setup**
   - `pom.xml`: Spring Boot Web, Data JPA, Security, Validation, `ojdbc11`, JJWT (`0.12.6`), H2 (for integration tests).
   - `src/main/resources/application.properties`: Oracle JDBC (`jdbc:oracle:thin:@//localhost:1521/FREEPDB1`, user `adminschool`, `spring.jpa.hibernate.ddl-auto=validate`).
   - `entity/`: JPA entities matching the Oracle Schema V2 tables (`UTILISATEUR`, `ELEVE`, `ENSEIGNANT`, `ANNEESCOLAIRE`, `PERIODE`, `NIVEAU`, `FILIERE`, `CLASSE`, `MATIERE`, `INSCRIPTION`, `AFFECTATION`, `SALLE`, `SEANCE`).
   - `config/AdminBootstrapRunner.java`: Creates the initial `ADMIN` account with `BCryptPasswordEncoder` on startup if no `ADMIN` exists in `UTILISATEUR`.

2. **JWT and Spring Security**
   - `security/JwtService.java`, `security/JwtAuthenticationFilter.java`, `security/CustomUserDetailsService.java`, `security/SecurityConfig.java`.
   - Stateless JWT authentication, BCrypt password hashing, CORS for `http://localhost:3000` & `http://localhost:5173`, `ROLE_ADMIN` guard on `/api/admin/**`.
   - `controller/AuthController.java`: `/api/auth/login`, `/api/auth/register`, `/api/auth/me`, `/api/auth/forgot-password`, `/api/auth/reset-password`.
   - `controller/HealthController.java`: `/api/health` (returns `503` if Oracle is unreachable).

3. **User management APIs**
   - `controller/UserController.java` (`/api/admin/users`)
   - `controller/StudentController.java` (`/api/admin/students`)
   - `controller/TeacherController.java` (`/api/admin/teachers`)
   - Enforces role-profile consistency (`ELEVE` ↔ `UTILISATEUR`, `ENSEIGNANT` ↔ `UTILISATEUR`, `ADMIN` has neither).

4. **Academic management APIs**
   - `controller/SchoolYearController.java` (`/api/admin/school-years`)
   - `controller/PeriodController.java` (`/api/admin/periods`)
   - `controller/LevelController.java` (`/api/admin/levels`)
   - `controller/TrackController.java` (`/api/admin/tracks`)
   - `controller/ClassController.java` (`/api/admin/classes`)
   - `controller/SubjectController.java` (`/api/admin/subjects`)
   - `controller/RoomController.java` (`/api/admin/rooms`)
   - `controller/AdminBootstrapController.java` (`/api/admin/bootstrap`)

5. **Enrollment and assignment APIs**
   - `controller/EnrollmentController.java` (`/api/admin/enrollments`)
     - Enforces matching school year (`CLASSE.ANNEE_ID == INSCRIPTION.ANNEE_SCOLAIRE_ID`), class capacity (`CLASSE.CAPACITE`), and at most one `ACTIVE` enrollment per student and school year.
   - `controller/AssignmentController.java` (`/api/admin/assignments`)
     - Enforces unique `(ENSEIGNANT_ID, CLASSE_ID, MATIERE_ID)` and positive coefficient.

6. **Timetable APIs and validation**
   - `controller/TimetableController.java` (`/api/admin/timetable`)
   - Transactional validation in `TimetableService`:
     - `DATE_FIN > DATE_DEBUT`
     - Room capacity (`SALLE.CAPACITE >= active enrolled students in CLASSE`)
     - No overlapping `SEANCE` for the same room, teacher, or class.

---

## 2. Running Locally Against Oracle

1. Make sure Oracle 26ai Free (`FREEPDB1`) is running and `SCHOOLJEE_schema_v2.sql` has been executed as `adminschool`.
2. Configure `DB_PASSWORD` (and optionally `DB_USERNAME=adminschool`) either in `backend/.env` (copy from `.env.example`) or in PowerShell:

```powershell
$env:JAVA_HOME="C:\Program Files\Java\jdk-25"
$env:DB_PASSWORD="your_oracle_schooljee_password"
$env:JWT_SECRET="replace-with-a-long-random-secret-key-minimum-32-chars"
```

3. Run the backend (port `8080`):

```powershell
cd backend
mvn spring-boot:run
```

4. Default bootstrapped Admin account (created automatically if `UTILISATEUR` has no `ADMIN`):
   - **Email:** `marie.dupont@lycee.fr`
   - **Password:** `Admin123!`

5. Start the frontend in a second terminal (`http://localhost:3000`):

```powershell
cd frontend
npm run dev
```

---

## 3. Running Integration Tests

Tests run against an in-memory H2 database in Oracle compatibility mode (`application-test.properties`):

```powershell
cd backend
mvn test
```
