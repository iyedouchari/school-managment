# Person 2 - Backend Development Journal

## Current Project Status
- Integration locale Database First, integration/database-first. Oracle reel en attente de PDB isolee.
- Verification globale : Maven package 14/14. Frontend 9/9 et build valide. H2 et navigateur testes. Historique Git a finaliser.

## Module Progress
- [x] Evaluation
- [x] Note
- [x] Weighted averages
- [x] Absence
- [x] Bulletin
- [x] Ressource
- [x] Dashboard
- [x] Frontend integration
- [x] H2 and React contract integration testing
- [ ] Oracle testing

## Daily Development Log

### 2026-12-21

#### Tasks completed
- Inspected project structure, architecture PDF (especially pp. 12–13), docs/architecture.md, Flyway V1–V3, JWT, Scope, CRUD, modules and React data loading.
- Baseline includes Evaluation, Note, Absence, Bulletin and Ressource with foreign keys, unique pairs and DTOs. Dashboard exposes student summaries and teacher contacts.
- React uses Axios, TanStack Query and Zod for evaluation list/form, grade entry/results, attendance register/history, report management/details, resources and three dashboards. Browser print handles PDF export.

#### Files created
- docs/PERSON_2_PROGRESS.md

#### Files modified
- See final inventory below.

#### Tests performed
- Backend ./mvnw.cmd -o test failed before compilation. Online retry started.

#### Problems encountered
- Spring Boot 3.5.7 parent unavailable offline.

#### Pending dependencies
- No missing Person 1 entities. Utilisateur, Enseignant, Eleve, Annee, Periode, Classe, Matiere, Inscription, Affectation and Seance available.

#### Remaining tasks
- Run Oracle and browser end-to-end verification.

#### Next session
- Read this journal, check git status, then verify Flyway migrations, duplicate constraints, report snapshots and LOB downloads on an isolated Oracle test schema.

## Technical Decisions
- Retain Java 17, Spring Data JPA, scalar IDs backed by Flyway foreign keys, shared Scope and transactional locking. Preserve live React contracts and normalized weighted grades out of 20.

## Known Issues
- Oracle integration unverified.

### Evaluation update (2026-12-21)
Added scoped detail lookup, closed-year deletion protection and SQL precision/length validation. Maven dependency download retried with network access.

### Note update
Added batch role and repeated enrollment checks plus column validation. Unique SQL pairs remain the final guard.

### Absence update
Added batch role and repeated enrollment checks plus column validation. Unique SQL pairs remain the final guard.

### Bulletin update
Enabled method validation for all three batch bodies, including null rows. Existing snapshot publication retained. Baseline Maven tests passed (2), evaluation compile and ReportCalculatorTest passed outside sandbox.

### Ressource update
Bound Base64 length before decoding, require PDF header and final marker, reject empty text-only materials. These checks do not scan document contents for malware.

### Dashboard update
GET /api/v1/me/dashboard returns all-period scoped counts and mean of weighted enrollment averages. Missing grades count only for teachers and active rosters. Existing endpoints supply recent rows, homework, assignments and report details. Intermediate Maven run passed 3 tests including duplicate rollback and zero weighting.

### React update
Shared useSchoolData fetches the scoped overview for all dashboards. Existing detail lists and admin period selectors remain live.

### Final verification (2026-12-21)

#### Files created
- backend/src/main/java/com/school/management/dashboard/dto/Overview.java
- backend/src/test/java/com/school/management/unit/AcademicAccessTest.java

#### Files modified
- backend/src/main/java/com/school/management/absence/controller/AbsenceBatchController.java - validate batch attendance and justification lengths.
- backend/src/main/java/com/school/management/absence/dto/AbsenceDto.java - validate batch attendance and justification lengths.
- backend/src/main/java/com/school/management/absence/dto/AbsenceEntry.java - validate batch attendance and justification lengths.
- backend/src/main/java/com/school/management/absence/service/AbsenceService.java - validate batch attendance and justification lengths.
- backend/src/main/java/com/school/management/bulletin/controller/BulletinController.java - validate batch elements before publication.
- backend/src/main/java/com/school/management/dashboard/controller/DashboardController.java - calculate and expose scoped totals.
- backend/src/main/java/com/school/management/dashboard/service/DashboardService.java - calculate and expose scoped totals.
- backend/src/main/java/com/school/management/evaluation/controller/EvaluationController.java - scope lookup, check year and enforce column limits.
- backend/src/main/java/com/school/management/evaluation/dto/EvaluationDto.java - scope lookup, check year and enforce column limits.
- backend/src/main/java/com/school/management/evaluation/service/EvaluationService.java - scope lookup, check year and enforce column limits.
- backend/src/main/java/com/school/management/note/controller/NoteBatchController.java - validate grade precision, comments and repeated enrollments.
- backend/src/main/java/com/school/management/note/dto/NoteDto.java - validate grade precision, comments and repeated enrollments.
- backend/src/main/java/com/school/management/note/dto/NoteEntry.java - validate grade precision, comments and repeated enrollments.
- backend/src/main/java/com/school/management/note/service/NoteService.java - validate grade precision, comments and repeated enrollments.
- backend/src/main/java/com/school/management/ressource/dto/RessourceDto.java - limit file size, check PDF boundaries and restrict downloads.
- backend/src/main/java/com/school/management/ressource/service/RessourceService.java - limit file size, check PDF boundaries and restrict downloads.
- backend/src/test/java/com/school/management/integration/SchoolTest.java - extend existing JWT and H2 workflow with permission, batch, file and dashboard assertions.
- backend/src/test/java/com/school/management/unit/ReportCalculatorTest.java - verify weighted zero grades.
- frontend/src/hooks/useSchoolData.ts - load shared dashboard totals once per refresh.
- frontend/src/pages/admin/AdminDashboard.tsx - display live dashboard totals.
- frontend/src/pages/eleve/EleveDashboard.tsx - display live dashboard totals.
- frontend/src/pages/enseignant/EnseignantDashboard.tsx - display live dashboard totals.

#### Tests performed
- backend ./mvnw.cmd -B test passed baseline after sandbox networking failed. Offline cache accessible outside sandbox.
- backend ./mvnw.cmd -o test passed 5 tests, zero skipped. Mockito covers unassigned teacher denial. MockMvc covers JWT, draft visibility, publication, snapshot stability, permissions, duplicates, rollback, dashboard totals and PDF byte transfer.
- frontend npm.cmd test passed 1 route test. npm.cmd run build passed TypeScript and Vite with dependency warnings and a 615 kB JS chunk.
- git diff --check passed with Windows line-ending warnings.

#### Technical decisions and limitations
- For students, combine visible grades across periods using assignment weights. Staff see the mean of visible enrollment averages. Attendance excludes cancelled sessions. Dashboard calculations currently scan collections in memory.
- Downloads require the assigned teacher or an enrolled student. Administrators retain metadata access. The PDF test checks byte transfer with a minimal signature fixture, not PDF rendering.
- No Oracle or interactive browser testing. No commits or pushes. Person 1 production modules unchanged.

### 2026-12-21 - Follow-up verification
Read journal and checked main. Maven cache resolved offline outside sandbox. backend ./mvnw.cmd -o test compiled and passed all 5 baseline tests. Local Oracle process present, no dedicated test datasource configured. Continued with isolated H2 Oracle mode.

#### Module review
- Traced evaluation forms, grade/attendance register, bulletin batch and detail actions, resource forms, dashboards, contacts and student statistics against controllers, DTOs, Flyway and role matrix on PDF page 8.
- Found teacher report leakage across subjects, missing appreciation length validation, empty grade form submission, a homework instruction mismatch and missing response checks for fields used by React.

#### Bulletin fix
Project teacher snapshots before search and pagination. Hide overall averages, rankings, attendance, unstructured text and general comments. Omit legacy reports without usable subject data. Reject repeated batch targets and appreciation over 240 characters.

#### Resource fix
Require nonblank homework instructions as in the React form. File-only supports remain valid.

#### Grade and response contract fixes
Disable empty grade submission in the shared register, preserving zero and attendance. Declare comments, attachment flag and bulletin metadata in Zod. Teacher report averages are null.

#### H2 test expansion
Added two teachers and two students sharing one class to exercise authorization, updates, rollback, publication, validation and response samples. Only synthetic data is written to ignored backend/target/react-contracts.json.

#### Authorization verification
backend ./mvnw.cmd -o test passed all 5 tests including the expanded multi-user workflow. Confirmed search and pagination after projection, zero weighting, cross-teacher denials and publication rollback.

#### Dashboard validation
Added React runtime validation of the dashboard and student summaries and a Node contract suite consuming MockMvc samples.

#### Frontend verification
frontend node --test tests/*.test.mjs passed all 5 tests. npm.cmd run build passed with bundle warning. Found historical attendance referencing sessions omitted by active-class access rules.

#### Attendance history fix
Added read-only dates, cancellation and subject from scoped attendance records. Shared attendance filter uses the returned cancellation flag. No expansion of timetable access.

#### Individual corrections and enrollment closure
Added MockMvc coverage for grade corrections, attendance create/update, malformed status, resource deletion, closed enrollment access and historical report visibility.

#### Closure verification
All 5 Maven tests and 5 Node tests passed. Production build passed. Identified equivalent missing lookup for historic grades after enrollment closure.

#### Grade history
Return read-only evaluation and course context only for closed enrollment marks after authorization. Use it for grade details, weighting and filters while keeping active course lists unchanged. Include authorized marks in the student dashboard.

#### Contract runner fix
Maven tests and TypeScript build passed after archive changes. Node could not resolve extensionless nested schema imports. Used the existing Vite loader for noteSchema and added an archived grade response check.

#### Follow-up file inventory
Created
- frontend/src/features/dashboard/schemas/dashboard.schema.ts
- frontend/tests/academic-contracts.test.mjs

Modified
- docs/PERSON_2_PROGRESS.md for ongoing task and verification records
- backend/src/main/java/com/school/management/absence/dto/AbsenceDto.java for read-only history fields
- backend/src/main/java/com/school/management/absence/mapper/AbsenceMapper.java for session and subject details
- backend/src/main/java/com/school/management/note/dto/NoteDto.java for archived grade context
- backend/src/main/java/com/school/management/note/mapper/NoteMapper.java for closed enrollment details
- backend/src/main/java/com/school/management/dashboard/service/DashboardService.java for historical grades
- backend/src/main/java/com/school/management/bulletin/dto/BulletinDto.java for appreciation length
- backend/src/main/java/com/school/management/bulletin/service/BulletinService.java for teacher projections and publication checks
- backend/src/main/java/com/school/management/ressource/service/RessourceService.java for homework validation
- backend/src/test/java/com/school/management/integration/SchoolTest.java for multi-user workflows and synthetic responses
- frontend/src/features/absence/pages/SuiviAbsences.tsx for past session details
- frontend/src/features/absence/schemas/absence.schema.ts for historical attendance fields
- frontend/src/features/bulletin/schemas/bulletin.schema.ts for nullable teacher average and snapshot fields
- frontend/src/features/inscription/components/Registre.tsx for grade submission only
- frontend/src/features/note/pages/Notes.tsx for historical filters
- frontend/src/features/note/schemas/note.schema.ts for comments and archive context
- frontend/src/features/ressource/schemas/ressource.schema.ts for attachment availability
- frontend/src/hooks/useSchoolData.ts for dashboard response validation
- frontend/src/utils/school.ts for grade lookups and attendance cancellation filtering

#### Follow-up results and next session
- Run backend ./mvnw.cmd -o test first to refresh ignored target/react-contracts.json and target/archived-notes.json. Final run passed 5/5 with H2, Flyway, JWT, MockMvc and Mockito.
- From frontend run node --test tests/*.test.mjs. Final run passed 6/6 with Node 25. npm.cmd run build passed, JS chunk about 620 kB. git diff --check passed.
- Reviewed the five academic collection contracts, individual writes, bulk actions, allowed deletions, file transfer, dashboard, statistics and contacts. Tests exercise representative payloads and authorization boundaries. Browser interaction and Oracle behavior remain unverified.
- Next session read journal and inspect git status, then validate browser flows and a dedicated Oracle schema when available. No Person 1 backend changes, commits or pushes.

### 2026-12-23
#### Tasks completed
- Read SCHOOLJEE_schema_v2.sql and SCHOOLJEE_Database_Documentation.docx from Downloads, journal, project architecture and current SQL/Java/React contracts. Existing V1-V3 cover all eight FKs and three unique pairs. No missing Person 1 dependency. No legacy DDL executed.

#### Database changes
Added V4 for timestamps, URL, wider text, defaults and enum/range checks. Preserved V1-V3, production Oracle and existing wider numeric columns.

#### Attendance, grades, reports and dashboards
Mapped audit dates, widened validators, added JUSTIFIE and VALIDE. Validated reports freeze their contents. Retained atomic validation and publication for current draft clients.

#### Resource compatibility
Added legacy categories, HTTPS link metadata, dateAjout and description alias alongside authenticated BLOB downloads. Applied legacy title/type lengths and adjusted the report validation test boundary.

#### Migration testing
First Maven run compiled but H2 treated DEFAULT as a data type in Oracle MODIFY statements. Restated the V1 types in V4 for portability.

#### H2 rerun
backend ./mvnw.cmd -o test passed 5/5 including the V4 migration on H2 in Oracle mode.

#### React status changes
Updated the register, attendance totals, report validation and publishing actions, dashboard counts, types and form limits. No changes to Person 1 entities.

#### React resources
Added legacy type selection and HTTPS links with no referrer. Included all non-homework categories in supports and student dashboard.

#### Verification expansion
React production build passed. Added SQL integrity and default probes, timestamp stability, HTTPS metadata, JUSTIFIE counting, VALIDE authorization and frozen publication checks to the multi-user workflow.

#### V4 workflow results
All five Maven tests and six Node tests passed. H2 checked NOT NULL and default metadata and rejected invalid types, states and averages. Two-step publication retained the validated grade after correction.

#### Summary consistency
Count explicit JUSTIFIE plus historical ABSENT with nonblank justification in dashboards and bulletin details. Added cross-stack checks for V4 response samples.

#### Database reference
Created docs/database-person-2.md with SQL mappings, API names, compatibility decisions, enrollment and role rules, migration behavior and Oracle verification steps.

#### Upgrade coverage
Added a populated V3 H2 migration test for timestamp defaults, grade precision, historical report preservation and Flyway validation.

#### Files created
- docs/database-person-2.md
- backend/src/main/resources/db/migration/V4__schooljee_pedagogie.sql
- backend/src/test/java/com/school/management/integration/PedagogyMigrationTest.java

#### Files modified
- docs/PERSON_2_PROGRESS.md for the daily record
- backend/src/main/java/com/school/management/absence/dto/AbsenceDto.java
- backend/src/main/java/com/school/management/absence/dto/AbsenceEntry.java
- backend/src/main/java/com/school/management/absence/entity/Absence.java
- backend/src/main/java/com/school/management/absence/mapper/AbsenceMapper.java
- backend/src/main/java/com/school/management/absence/service/AbsenceService.java
- backend/src/main/java/com/school/management/bulletin/dto/BulletinDto.java
- backend/src/main/java/com/school/management/bulletin/entity/Bulletin.java
- backend/src/main/java/com/school/management/bulletin/mapper/BulletinMapper.java
- backend/src/main/java/com/school/management/bulletin/service/BulletinService.java
- backend/src/main/java/com/school/management/dashboard/dto/Overview.java
- backend/src/main/java/com/school/management/dashboard/service/DashboardService.java
- backend/src/main/java/com/school/management/evaluation/dto/EvaluationDto.java
- backend/src/main/java/com/school/management/note/dto/NoteDto.java
- backend/src/main/java/com/school/management/note/dto/NoteEntry.java
- backend/src/main/java/com/school/management/note/entity/Note.java
- backend/src/main/java/com/school/management/note/mapper/NoteMapper.java
- backend/src/main/java/com/school/management/note/service/NoteService.java
- backend/src/main/java/com/school/management/ressource/dto/RessourceDto.java
- backend/src/main/java/com/school/management/ressource/entity/Ressource.java
- backend/src/main/java/com/school/management/ressource/mapper/RessourceMapper.java
- backend/src/main/java/com/school/management/ressource/service/RessourceService.java
- backend/src/test/java/com/school/management/integration/SchoolTest.java
- frontend/src/features/absence/pages/SuiviAbsences.tsx
- frontend/src/features/absence/schemas/absence.schema.ts
- frontend/src/features/bulletin/pages/BulletinDetails.tsx
- frontend/src/features/bulletin/pages/GestionBulletins.tsx
- frontend/src/features/bulletin/schemas/bulletin.schema.ts
- frontend/src/features/dashboard/schemas/dashboard.schema.ts
- frontend/src/features/evaluation/pages/EvaluationForm.tsx
- frontend/src/features/inscription/components/Registre.tsx
- frontend/src/features/inscription/components/Roster.tsx
- frontend/src/features/note/schemas/note.schema.ts
- frontend/src/features/ressource/pages/Ressources.tsx
- frontend/src/features/ressource/schemas/ressource.schema.ts
- frontend/src/pages/admin/AdminDashboard.tsx
- frontend/src/pages/eleve/EleveDashboard.tsx
- frontend/src/utils/school.ts
- frontend/tests/academic-contracts.test.mjs

#### Tests performed
- backend ./mvnw.cmd -o test compiled and passed all 6 tests. The populated V3 upgrade preserved original four-place values, comments and publication state. Flyway validated V4. The H2 role workflow and four unit tests passed.
- frontend node --test tests/*.test.mjs passed 7/7 including V4 samples. npm.cmd run build passed with the existing large chunk warning. git diff --check passed.
#### Problems encountered
- Resolved the H2 MODIFY syntax problem described above. No Oracle instance was used. Preexisting timestamps cannot be recovered from missing columns. Migration time is a fallback.
#### Pending dependencies
- No missing Person 1 relationship. Shared register changes apply to attendance and grades only. No Person 1 backend changes.
#### Remaining tasks
- Validate Oracle DDL on an isolated V3 copy, check timestamps, CLOB/BLOB behavior and concurrent writes per docs/database-person-2.md. Browser interaction remains untested.
#### Next session
- Read journal and inspect Git before resuming. Run the Oracle checklist when a dedicated instance is available. No commits or pushes.

#### GitHub delivery
- User authorized committing and pushing the Person 2 implementation to origin/main. Reference PDF excluded.

### 2026-12-31 - Integration
- Inspected journal and Git, fetched both branches and created integration/database-first from main. PDF already untracked. Compared SC_* and SCHOOLJEE V2. Planned selective integration of health, management and profile with one Spring context and role router.
- Disabled runtime schema initialization and Flyway, enabled Hibernate validation and prepared test-only H2 before startup. Adapted the health controller to the active repository and omitted public user counts.

- Initial Hibernate validation failed for NUMBER identities and Oracle-mode DATE. Mapped numeric identifiers and flags explicitly and bound LocalDate through TIMESTAMP for Oracle-mode metadata. Maven passed 6 tests after corrections.
- Reconnected management pages, student registration and authenticated profile. Added health and anonymous denial checks.

- Fixed a TypeScript account-list mismatch by limiting the user schema to public fields. Added tests for the 13 admin collections, activation, password change and JWT revision.

- Maven 6/6, Node 8/8, TypeScript and Vite passed. Prepared fresh H2 manually via RunScript in backend/target. Spring Boot started on loopback port 18087 and returned UP. Chrome logged in and rendered all 18 administration menu links. Corrected favicon, user form autocomplete and profile alias.

- Chrome traversed all 34 menu links across three roles with isolated accounts. Ported the 11 administrative delete operations via a dedicated base controller and transactional repository calls. Added denial, conflict, self-delete and missing-record cases.

- Maven 6/6 after administrative DELETE tests. Restricted Flyway dependencies to test scope. Dev now requires an existing database. Updated README for manual preparation.

- Packaged JAR started with IFEXISTS on H2. GET /api/health returned UP. Confirmed React form creation of a level through the packaged service. Updated demo launcher to explicitly prepare an isolated temporary fixture before validation. Oracle V2 remains incompatible.

- Final browser pass on a populated H2 class and two reports via Test School.cmd. 18 admin + 8 teacher + 8 student menu entries and 8 dynamic pages rendered. Demo server stopped. See docs/integration-report.md for file inventory, routes, manual setup and outstanding V2 conflicts.
- Remains pending: final branch merge, approved storage for V2 differences, legacy recovery and activation functionality, actual Oracle validation. Next session check git status and report first. Integration work uncommitted. No push.

### 2026-12-31 - SCHOOLJEE V2
- Reviewed integration notes, local changes, branch ancestry and V2. User authorized controlled script preparation. Added database SQL for new and existing installations. Oracle XE is outside the isolated test boundary. Docker daemon unavailable.

- Aligned 18 entities on the unprefixed tables and IDENTITY. Numeric foreign keys stay explicit. Added year derivation, class capacity and active year support. V1-V4 are retained for history. Integration fixture loads the final schema externally before Spring.

- Targeted SchoolTest passed against the unified SQL with two H2-only translations for conditional unique indexes. Updated fixture launcher, administration fields and DTO lengths, and added enrollment capacity checks.

- SchoolTest passed on the unified schema. Ported branch 1 MockMvc scenarios with an isolated test database and non-production credentials. Added /api/admin and /api/auth compatibility paths routed through the existing services.

- Original branch 1 tests exposed a stale JWT on password restoration and missing timetable assignment creation. The test now explicitly verifies old-token rejection then uses the renewed token. Adapted automatic assignment creation under the same transaction as the timetable write, so a collision rolls it back.

- Four original branch 1 scenarios now pass. Added controlled account recovery with an admin-issued 15-minute single-use code stored as a BCrypt digest and invalidated with the JWT revision. Added two required columns in both manual installation paths.

- Added PDF export from frozen report contents and the permitted student/admin UI. Teacher and unrelated student checks, timetable rollback and class capacity rollback added to tests.

- Resolved PDF fixture local variable collision. Targeted backend rerun queued after test compilation failed.

- Targeted tests passed 5/5 with PDF download and rollback checks. Parsed the PDF using strict pypdf and extracted the mean. Added schema constraint probes and an application initializer enforcing Database First across profiles.

- Targeted 6/6 tests passed for schema constraints, workflow and branch 1 including transactional rollback and concurrent duplicate submission. Examined the two Git trees via cat-file and matched V2 metadata to final SQL and entities.

- Added matching by unique profile email, nullable teacher specialty from V2, guarded profile edits and role-based registration routes. Added environment override regression tests.

- Isolated schema policy test and original workflow compiled. Tightened Oracle checks for identity columns, FK count, LOB types and JWT revision. Global validation started.

- Offline Maven package passed all 12 tests. Frontend TypeScript/build passed with the existing bundle warning. Browser test via the new schema and demo passed ADMIN level create/update/delete, draft validation and publication, ENSEIGNANT report changes, grade form, attendance correction and material creation, ELEVE consultation and access redirect. Additional account path checks queued.

- Isolated demo action checks successful for administration changes and grade publication. Added file-based H2 reopen fixture and extended legacy DTO data. Oracle environment not used.

- Negative Hibernate validation, filtered admin data, null V2 details and dates, explicit WRITE_LOCK validation. Oracle is outside the isolated fixture.

- Five targeted tests passed including rejection of a renamed RESSOURCE.FICHIER, before any automatic repair. Node 9/9, frontend production build exit 0. Adapted SCHOOLJEE V2 plus database/upgrade_from_v2.sql on a separate H2 memory database preserved the level, active user, year and lock defaults. SQL*Plus guards and true Oracle execution still require the DBA.

- Enabled pending student and teacher signup with the legacy profile fields. Verified privileged self-assignment refusal and both legacy role denials in MockMvc assertions. Frontend tests now assert required registration fields.

- Academic service owns class capacity. Preserved sessions on non-sensitive name updates. Extended year activation, room update, bootstrap scope and SQL account checks.
- Second browser pass after final packaging: admin 18/18, teacher 8/8, student 8/8 in Chrome. Approved pending test signup in React. Verified grade/attendance edits and student consultation. Maven package 14/14, TypeScript/Vite passed, Node 9/9 (bundle warning).
- Updated README, docs/architecture.md, docs/integration-report.md and database/README.md. The latter contains a conservative SC_* V4 transfer procedure. Reference PDF excluded.
- Local commit blocked by approval review. No push or main merge. Keep both source histories. Outstanding DBA-only checks and remaining manual paths in the integration report.

- Last run with the packaged server and compiled SPA. Activated a newly registered student in the management form. Rechecked 34/34 links with populated data, registration, role redirect, grades, publication, attendance and materials. Local commits blocked by approval. Main and the remote were not changed.

- Local functional verification on main. Read-only counts on the historical local H2 file found one original dev fixture (admin@school.local, ADMIN, revision 0) and no other domain rows. Deleted that row only with predicates on role, address, ID, revision and empty related tables. Verified zero users. No Oracle DML or DDL.
- Removed automatic account creation and dev credentials. Oracle profiles use one SCHOOLJEE schema. H2 and archived Flyway scripts are test-only. The manual test fixture now initializes the account from isolated test inputs before Spring starts.

- Isolated Spring integration tests passed after removing the empty-base initializer. Adapted Test School.cmd and frontend/demo.mjs for explicit preparation with the shared SQL, three roles, fictional Tunisian data and a locally excluded account file. Removed the H2 dependency from the application runtime.
