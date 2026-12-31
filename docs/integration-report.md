# Integration Database First

## Plan et ecarts de branches

Branche locale `integration/database-first`, base main `30a54c0`. La branche `origin/aminove49-patch-1-backend` (`7f6d702`) descend de main. Comparaison de 178 fichiers differents avec les changements locaux de depart. Le portage fonctionnel est dans l'arbre de travail. La jonction des deux historiques reste a enregistrer.

1. Comparaison du rapport precedent, des scripts V2 et SC, inventaire des deux arbres, profils, DTO, routes et tests.
2. DDL Oracle unique et extension V2. Validation stricte des 18 entites avec une fixture SQL separee.
3. Portage de l'administration et des contrats anglais sur les memes services. Gestion des comptes, de la capacite et du planning, profil, pedagogie et bulletins dans une session commune.
4. Controles cibles puis compilation globale, HTTP, navigateur et preparation de livraison.

La branche 1 contient le second package com.edugestion.schooljee avec 13 entites qui recouvrent les referentiels existants, Spring Security, des services admin, les DTO en anglais, un second shell et ses tests. Main contient les 18 entites SC, les ecrans des trois roles et les modules pedagogiques. Les POM, les points d'entree React, les contexts, les layouts et la navigation different. Une seconde application, deux versions de securite, le profil create-drop, le stockage simule du portail et les bundles generes sont ecartes. Les sources restent accessibles par le SHA de la branche. Portage du controle de disponibilite et des quatre scenarios de test avec la fixture H2 commune et une verification de revocation. Les services existants centralisent les regles. AdministrationService convertit les requetes de la premiere interface vers les DTO valides et les memes services transactionnels. Une seule compilation Maven et un seul routeur React.

## SQL vers Java

Oracle V2 et extensions manuelles dans [database](../database/README.md). Chaque ligne utilise Row.id, ID identity, les identifiants de reference Long et les FK explicites. Les 18 repositories Spring Data reutilisent les services et le catalogue. Les champs relationnels sont scalaires. Pas de jointure implicite ni de cascade de suppression. Les liens utilisateurs uniques d'Eleve et Enseignant, l'annee composite de l'inscription et les associations enseignant/classe/matiere sont controles en base. Le tableau de bord agrege les donnees autorisees. La ligne WRITE_LOCK permet SELECT FOR UPDATE pour serialiser les validations metier. La fermeture d'une periode et la publication sont transactionnelles. La correction ulterieure d'une note ne modifie pas la copie validee. Les anciens champs V2 facultatifs restent lisibles.

| Entite | Table | Champs et colonnes | References |
|---|---|---|---|
| Absence | ABSENCE | seance=SEANCE_ID, inscription=INSCRIPTION_ID, statut=STATUT, justification=JUSTIFICATION, dateSaisie=DATE_SAISIE | SEANCE, INSCRIPTION |
| Affectation | AFFECTATION | enseignant=ENSEIGNANT_ID, classe=CLASSE_ID, matiere=MATIERE_ID, coefficient=COEFFICIENT | ENSEIGNANT, CLASSE, MATIERE |
| Annee | ANNEESCOLAIRE | libelle=LIBELLE, debut=DATE_DEBUT, fin=DATE_FIN, cloture=CLOTURE, actif=ACTIF |  |
| Bulletin | BULLETIN | inscription=INSCRIPTION_ID, periode=PERIODE_ID, moyenne=MOYENNE, details=DETAILS, statut=STATUT, snapshot=SNAPSHOT, appreciation=APPRECIATION, publication=PUBLICATION, dateGeneration=DATE_GENERATION | INSCRIPTION, PERIODE |
| Classe | CLASSE | annee=ANNEE_ID, niveau=NIVEAU_ID, filiere=FILIERE_ID, nom=NOM, capacite=CAPACITE | ANNEESCOLAIRE, NIVEAU, FILIERE |
| Eleve | ELEVE | utilisateur=UTILISATEUR_ID, matricule=MATRICULE, nom=NOM, prenom=PRENOM, dateNaissance=DATE_NAISSANCE, telephone=TELEPHONE, adresse=ADRESSE | UTILISATEUR |
| Seance | SEANCE | affectation=AFFECTATION_ID, salle=SALLE_ID, debut=DATE_DEBUT, fin=DATE_FIN, annulee=ANNULEE, type=TYPE_SEANCE | AFFECTATION, SALLE |
| Enseignant | ENSEIGNANT | utilisateur=UTILISATEUR_ID, matricule=MATRICULE, nom=NOM, prenom=PRENOM, specialite=SPECIALITE, telephone=TELEPHONE, dateEmbauche=DATE_EMBAUCHE | UTILISATEUR |
| Evaluation | EVALUATION | affectation=AFFECTATION_ID, periode=PERIODE_ID, titre=TITRE, type=TYPE_EVALUATION, jour=DATE_EVALUATION, coefficient=COEFFICIENT, bareme=BAREME | AFFECTATION, PERIODE |
| Filiere | FILIERE | nom=NOM, description=DESCRIPTION |  |
| Inscription | INSCRIPTION | eleve=ELEVE_ID, classe=CLASSE_ID, entree=DATE_INSCRIPTION, statut=STATUT, annee=ANNEE_SCOLAIRE_ID | ELEVE, CLASSE |
| Matiere | MATIERE | code=CODE, nom=NOM, description=DESCRIPTION |  |
| Niveau | NIVEAU | nom=NOM |  |
| Note | NOTE | evaluation=EVALUATION_ID, inscription=INSCRIPTION_ID, valeur=VALEUR, commentaire=COMMENTAIRE, dateSaisie=DATE_SAISIE | EVALUATION, INSCRIPTION |
| Periode | PERIODE | annee=ANNEE_ID, nom=NOM, debut=DATE_DEBUT, fin=DATE_FIN, cloture=CLOTURE | ANNEESCOLAIRE |
| Ressource | RESSOURCE | affectation=AFFECTATION_ID, titre=TITRE, type=TYPE, consignes=DESCRIPTION, echeance=ECHEANCE, dateAjout=DATE_AJOUT, fichierUrl=FICHIER_URL | AFFECTATION |
| Salle | SALLE | numero=NUMERO, capacite=CAPACITE, type=TYPE_SALLE |  |
| Utilisateur | UTILISATEUR | resetHash=RESET_HASH, resetExpiration=RESET_EXPIRATION, email=EMAIL, hash=PASSWORD_HASH, role=ROLE, actif=ACTIF, revision=REVISION, prenom=PRENOM, nom=NOM, dateModification=DATE_MODIFICATION |  |

## Contrats conserves

- GET /api/health, GET /api/v1/auth/me, POST /api/v1/auth/login, inscription, register, password, logout, recovery/{id} et reset-password. POST /api/auth/login, register, change-password, forgot-password, reset-password, logout et GET /api/auth/me. Le profil accepte /profil ainsi que /{role}/profil. Les visiteurs utilisent /login, /register, /forgot-password, /reset-password. Inscription en attente et activation administrative. Recuperation via controle humain de l'identite puis code a usage unique de 15 minutes pour un non-administrateur actif. L'ancien changement direct par email seul a ete remplace par ce circuit. BCrypt et revision de jeton, duree de session 1 h.
- GET, POST, PUT par id et DELETE administratif sur les collections /api/v1 sauf exceptions. Listes q, page, size de 1 a 500. Doublons et conflits 409, saisie 400, jeton absent ou invalide 401, acces interdit 403, ligne absente 404. L'utilisateur courant ne peut pas se supprimer. Les references protegees par FK refusent les suppressions. La gestion academique n'expose pas DELETE sur les annees et les periodes.
- GET /api/admin/bootstrap et conventions d'origine ci-dessous. PATCH school-years/{id}/activate, users/{id}/status et enrollments/{id}/status sous /api/admin. Generation des noms de comptes de profil sans adresse avec un domaine reserve et activation manuelle. Si une identification par nom est ambigue, fournir un ID. Jour et plage seuls designent la premiere occurrence dans l'annee. Les dates explicites restent prioritaires. Le statut actif de l'annee est distinct de la cloture. Les places disponibles sont controlees dans le service d'inscription.

| /api/admin | /api/v1 |
|---|---|
| users, students, teachers | utilisateurs, eleves, enseignants |
| school-years, periods | annees-scolaires, periodes |
| levels, tracks, classes | niveaux, filieres, classes |
| subjects, rooms, timetable | matieres, salles, seances |
| assignments, enrollments | affectations, inscriptions |

Les memes pages React servent la gestion via /admin/{collection}, avec emploi-du-temps pour les seances. Voir frontend/src/routes/AppRoutes.tsx et navigation.ts pour les trois espaces. La navigation respecte le role. Chaque service filtre a nouveau les donnees. Voir [architecture](architecture.md) pour les tableaux de bord et les lots. GET /api/v1/bulletins/{id}/pdf exporte le bulletin publie pour son titulaire et l'administrateur. Le rendu PDF utilise WinAnsi et les donnees figees. Pour les caracteres hors WinAnsi, utiliser la vue imprimable du navigateur. Les liens externes HTTPS sont servis par leur hebergeur.

## Recette locale du 31 decembre 2026

- Avec Java 25, Maven hors ligne (release 17), mvnw.cmd -o package a construit le JAR. 14 tests reussis, 0 ignore. Mapping positif sur H2 Oracle. La colonne FICHIER renommee fait echouer Hibernate en validate, sans reparation. Reouverture H2 fichier, integrite des FK, unicite conditionnelle, capacite, collision de planning, transaction annulee, doublon concurrent, revision JWT, perimetres, export PDF et ACL. Extraction PDF stricte verifiee avec pypdf. Les tests originaux qui couvrent V1-V4 utilisent toujours leur fixture historique en memoire. Les nouveaux parcours utilisent exclusivement database/schema.sql prepare avant le contexte Spring.
- Test manuel H2 du SQL V2 fourni avec donnees, puis du delta SQL adapte. Ligne niveau conservee, revision a 0, utilisateur actif O, cloture a 0 et verrou 1. H2 remplace les deux index fonctionnels Oracle par des colonnes calculees et adapte MODIFY. Les blocs SQL*Plus, l'identite Oracle, les droits du compte DML, les LOB, les verrous et la precision du pilote Oracle restent a exercer dans une PDB de test isolee. Docker indisponible. Aucune execution Oracle.
- Apres Maven, node --test tests/*.test.mjs dans frontend passe 9/9. npm.cmd run build passe TypeScript et Vite, avertissement de taille du bundle. Les premiers ecarts portaient sur les types numeriques, DATE, une revision JWT invalidee, la creation implicite d'une affectation et un conflit de nom local dans le test PDF. Corriges et retestes.
- Test School.cmd, Chrome sans interface sur boucle locale. 34 liens de menus et 8 pages contextuelles au cours de l'integration. Nouvelle verification avec le JAR unifie, base H2 isolee et donnees reelles de demonstration. Compte eleve demande, active par ADMIN, puis connexion et redirection vers son role. Creation de niveau, validation et publication de bulletin, modification d'evaluation et de note, retard et publication de support, consultation par ELEVE. Tests HTTP complets de la chaine classe, inscription, affectation, seance, evaluation, note, absence, bulletin puis ressource.
- Limites de recette. Les contrats historiques sont verifies par les quatre scenarios de la branche 1, les routes v1 et les tests transversaux. Toutes les permutations des filtres, des formulaires et toutes les donnees historiques Oracle ne sont pas couvertes. La recuperation exige le controle humain du titulaire. Les pages et composants de gestion remplacent les modales et les donnees fictives de la premiere interface. Aucune demonstration Oracle sur la base reelle.


## Verification finale

Sur le JAR livre et Vite preview, demande de compte, activation dans le formulaire administrateur, connexion du nouvel eleve et redirection hors de l'espace admin. Sur des donnees de demonstration isolees, 34/34 liens du menu, validation et publication du bulletin 2. Modification du titre, de la note et de la presence par le professeur et ajout de contenu. Consultation du nouvel etat par l'eleve. Les essais ont porte sur des donnees locales synthetiques. La liaison des historiques attend l'autorisation de commit.

## Fichiers locaux concernes
- README.md
- Test School.cmd
- backend/pom.xml
- backend/src/main/java/com/school/management/absence/dto/AbsenceDto.java
- backend/src/main/java/com/school/management/absence/entity/Absence.java
- backend/src/main/java/com/school/management/affectation/controller/AffectationController.java
- backend/src/main/java/com/school/management/affectation/entity/Affectation.java
- backend/src/main/java/com/school/management/anneescolaire/dto/AnneeDto.java
- backend/src/main/java/com/school/management/anneescolaire/entity/Annee.java
- backend/src/main/java/com/school/management/anneescolaire/mapper/AnneeMapper.java
- backend/src/main/java/com/school/management/anneescolaire/service/AnneeService.java
- backend/src/main/java/com/school/management/auth/controller/AccountController.java
- backend/src/main/java/com/school/management/auth/controller/AuthController.java
- backend/src/main/java/com/school/management/auth/service/AuthService.java
- backend/src/main/java/com/school/management/bulletin/controller/BulletinController.java
- backend/src/main/java/com/school/management/bulletin/dto/BulletinDto.java
- backend/src/main/java/com/school/management/bulletin/entity/Bulletin.java
- backend/src/main/java/com/school/management/bulletin/mapper/BulletinMapper.java
- backend/src/main/java/com/school/management/bulletin/service/BulletinService.java
- backend/src/main/java/com/school/management/bulletin/service/ReportPdf.java
- backend/src/main/java/com/school/management/classe/controller/ClasseController.java
- backend/src/main/java/com/school/management/classe/dto/ClasseDto.java
- backend/src/main/java/com/school/management/classe/entity/Classe.java
- backend/src/main/java/com/school/management/classe/mapper/ClasseMapper.java
- backend/src/main/java/com/school/management/classe/service/ClasseService.java
- backend/src/main/java/com/school/management/common/controller/AcademicAdminController.java
- backend/src/main/java/com/school/management/common/controller/AdministrationController.java
- backend/src/main/java/com/school/management/common/controller/HealthController.java
- backend/src/main/java/com/school/management/common/entity/OuiNon.java
- backend/src/main/java/com/school/management/common/entity/Row.java
- backend/src/main/java/com/school/management/common/exception/ApiExceptionHandler.java
- backend/src/main/java/com/school/management/common/repository/Catalog.java
- backend/src/main/java/com/school/management/common/service/AdministrationService.java
- backend/src/main/java/com/school/management/common/service/CrudService.java
- backend/src/main/java/com/school/management/config/DatabaseFirstPolicy.java
- backend/src/main/java/com/school/management/eleve/controller/EleveController.java
- backend/src/main/java/com/school/management/eleve/dto/EleveDto.java
- backend/src/main/java/com/school/management/eleve/entity/Eleve.java
- backend/src/main/java/com/school/management/eleve/mapper/EleveMapper.java
- backend/src/main/java/com/school/management/emploidutemps/controller/SeanceController.java
- backend/src/main/java/com/school/management/emploidutemps/dto/SeanceDto.java
- backend/src/main/java/com/school/management/emploidutemps/entity/Seance.java
- backend/src/main/java/com/school/management/emploidutemps/mapper/SeanceMapper.java
- backend/src/main/java/com/school/management/emploidutemps/service/SeanceService.java
- backend/src/main/java/com/school/management/enseignant/controller/EnseignantController.java
- backend/src/main/java/com/school/management/enseignant/dto/EnseignantDto.java
- backend/src/main/java/com/school/management/enseignant/entity/Enseignant.java
- backend/src/main/java/com/school/management/enseignant/mapper/EnseignantMapper.java
- backend/src/main/java/com/school/management/evaluation/entity/Evaluation.java
- backend/src/main/java/com/school/management/evaluation/mapper/EvaluationMapper.java
- backend/src/main/java/com/school/management/filiere/controller/FiliereController.java
- backend/src/main/java/com/school/management/filiere/dto/FiliereDto.java
- backend/src/main/java/com/school/management/filiere/entity/Filiere.java
- backend/src/main/java/com/school/management/filiere/mapper/FiliereMapper.java
- backend/src/main/java/com/school/management/inscription/controller/InscriptionController.java
- backend/src/main/java/com/school/management/inscription/dto/InscriptionDto.java
- backend/src/main/java/com/school/management/inscription/entity/Inscription.java
- backend/src/main/java/com/school/management/inscription/service/InscriptionService.java
- backend/src/main/java/com/school/management/matiere/controller/MatiereController.java
- backend/src/main/java/com/school/management/matiere/dto/MatiereDto.java
- backend/src/main/java/com/school/management/matiere/entity/Matiere.java
- backend/src/main/java/com/school/management/matiere/mapper/MatiereMapper.java
- backend/src/main/java/com/school/management/niveau/controller/NiveauController.java
- backend/src/main/java/com/school/management/niveau/dto/NiveauDto.java
- backend/src/main/java/com/school/management/niveau/entity/Niveau.java
- backend/src/main/java/com/school/management/note/entity/Note.java
- backend/src/main/java/com/school/management/periode/dto/PeriodeDto.java
- backend/src/main/java/com/school/management/periode/entity/Periode.java
- backend/src/main/java/com/school/management/ressource/dto/RessourceDto.java
- backend/src/main/java/com/school/management/ressource/entity/Ressource.java
- backend/src/main/java/com/school/management/salle/controller/SalleController.java
- backend/src/main/java/com/school/management/salle/dto/SalleDto.java
- backend/src/main/java/com/school/management/salle/entity/Salle.java
- backend/src/main/java/com/school/management/salle/mapper/SalleMapper.java
- backend/src/main/java/com/school/management/security/SecurityConfig.java
- backend/src/main/java/com/school/management/utilisateur/controller/UtilisateurController.java
- backend/src/main/java/com/school/management/utilisateur/dto/UtilisateurDto.java
- backend/src/main/java/com/school/management/utilisateur/entity/Utilisateur.java
- backend/src/main/java/com/school/management/utilisateur/mapper/UtilisateurMapper.java
- backend/src/main/java/com/school/management/utilisateur/service/UtilisateurService.java
- backend/src/main/resources/META-INF/spring.factories
- backend/src/main/resources/application-dev.yml
- backend/src/main/resources/application-prod.yml
- backend/src/main/resources/application.yml
- backend/src/test/java/com/school/management/integration/SchemaContractTest.java
- backend/src/test/java/com/school/management/integration/SchoolTest.java
- backend/src/test/java/com/school/management/integration/SchooljeeBackendIntegrationTest.java
- backend/src/test/java/com/school/management/integration/UnifiedSchema.java
- database/README.md
- database/privileges.sql
- database/schema.sql
- database/seed.sql
- database/test-data.sql
- database/upgrade_from_v2.sql
- database/validation.sql
- docs/PERSON_2_PROGRESS.md
- docs/architecture.md
- docs/integration-report.md
- frontend/demo.mjs
- frontend/index.html
- frontend/src/api/axiosClient.ts
- frontend/src/components/shared/Sidebar.tsx
- frontend/src/features/auth/pages/LoginPage.tsx
- frontend/src/features/bulletin/pages/BulletinDetails.tsx
- frontend/src/features/eleve/components/EleveForm.tsx
- frontend/src/features/enseignant/schemas/enseignant.schema.ts
- frontend/src/features/evaluation/schemas/evaluation.schema.ts
- frontend/src/features/note/pages/Notes.tsx
- frontend/src/features/utilisateur/components/Management.tsx
- frontend/src/features/utilisateur/schemas/utilisateur.schema.ts
- frontend/src/hooks/useSchoolData.ts
- frontend/src/lib/schema.ts
- frontend/src/pages/eleve/EleveDashboard.tsx
- frontend/src/routes/AppRoutes.tsx
- frontend/src/routes/ProtectedRoute.tsx
- frontend/src/routes/navigation.ts
- frontend/tests/routes.test.mjs
