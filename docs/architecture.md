# Architecture et API

La base Oracle est geree par le DBA. SQL puis mapping JPA, repository, service, DTO et REST. Le contrat est consomme par React avec validation Zod. Voir [le referentiel](../database/README.md) et [la matrice des 18 modules](integration-report.md). Hibernate valide les colonnes et la connexion. L'application utilise uniquement les transactions metier.

## Backend · page 3

Le monolithe Spring Boot organise ses modules sous [com.school.management](../backend/src/main/java/com/school/management/). Les packages composés suivent la convention minuscule autorisée dans le dossier de conception. Les deux modules anneescolaire et emploidutemps contiennent les entités Annee et Seance.

Exemple pour [eleve](../backend/src/main/java/com/school/management/eleve/)

| Couche | Fichier | Responsabilité |
| --- | --- | --- |
| controller | EleveController.java | Exposer la collection /api/v1/eleves et les opérations HTTP héritées |
| service | EleveService.java | Valider le rôle et la liaison au compte |
| repository | EleveRepository.java | Accéder aux données avec Spring Data JPA |
| entity | Eleve.java | Mapper la table ELEVE |
| dto | EleveDto.java | Définir et valider les données échangées |
| mapper | EleveMapper.java | Convertir l’entité et le DTO |

Les 18 modules persistants réutilisent CrudController et CrudService dans common pour les opérations communes. Les règles spécifiques restent dans les services métier. Scope vérifie les droits sur chaque enregistrement. AuthService et JwtService gèrent la session. DashboardService calcule les statistiques et BulletinService fige les résultats à la publication. Le SQL actif est dans database/schema.sql. Les migrations SC historiques restent archivees. Les tests sont regroupés dans unit et integration.

## Frontend · page 4

Le point d’entrée main.tsx charge App.tsx, QueryProvider et AuthContext. ProtectedRoute limite la navigation aux routes de chaque rôle. AppRoutes déclare les 42 pages demandées et le tableau de bord administrateur. Les autres destinations redirigent vers le tableau de bord du rôle. Les écrans non demandés restent désactivés.

- features/eleve contient api, components, pages, hooks, types et schemas.
- pages/admin, pages/enseignant et pages/eleve contiennent les tableaux de bord.
- layouts regroupe les mises en page de connexion et de navigation.
- components/shared contient Sidebar, DataTable et SearchBar. components/ui contient le bouton partagé.
- api/axiosClient.ts centralise les appels HTTP. hooks/useSchoolData.ts charge les collections avec TanStack Query et les schémas Zod des modules.
- assets/stitch regroupe les tokens et métadonnées des écrans. Les exports originaux restent intacts.

Exécuter le test de périmètre des routes depuis frontend avec la commande node --test tests/routes.test.mjs.

## Modèle relationnel

```mermaid
erDiagram
    Utilisateur ||--o| Eleve : utilisateur
    Utilisateur ||--o| Enseignant : utilisateur
    Annee ||--o{ Periode : annee
    Annee ||--o{ Classe : annee
    Niveau ||--o{ Classe : niveau
    Filiere |o--o{ Classe : filiere
    Eleve ||--o{ Inscription : eleve
    Classe ||--o{ Inscription : classe
    Enseignant ||--o{ Affectation : enseignant
    Classe ||--o{ Affectation : classe
    Matiere ||--o{ Affectation : matiere
    Affectation ||--o{ Seance : affectation
    Salle ||--o{ Seance : salle
    Affectation ||--o{ Evaluation : affectation
    Periode ||--o{ Evaluation : periode
    Evaluation ||--o{ Note : evaluation
    Inscription ||--o{ Note : inscription
    Seance ||--o{ Absence : seance
    Inscription ||--o{ Absence : inscription
    Inscription ||--o{ Bulletin : inscription
    Periode ||--o{ Bulletin : periode
    Affectation ||--o{ Ressource : affectation
```

## Contrats HTTP

Préfixe /api/v1. Les échanges utilisent JSON. POST /auth/login et POST /auth/inscription reçoivent email et password. Une demande crée un compte ELEVE inactif. La connexion retourne user et token. Passer le jeton dans Authorization avec le préfixe Bearer. GET /auth/me retourne le compte. POST /auth/password reçoit previous et password. POST /auth/logout révoque les jetons du compte par incrément de révision.

Pour chaque collection, GET /{collection} accepte q, page dès 0 et size de 1 à 500. POST /{collection} crée une ligne. PUT /{collection}/{id} remplace les champs modifiables. Conserver les liens historiques lors des corrections. Les identifiants sont numériques. Les dates sont ISO et les horaires locaux sans fuseau. Le symbole ? désigne une valeur facultative.

| Collection | Champs en écriture |
| --- | --- |
| utilisateurs | email, role, actif, password à la création |
| eleves | utilisateur, matricule, nom, prenom |
| enseignants | utilisateur, matricule, nom, prenom, specialite |
| annees-scolaires | libelle, debut, fin, cloture |
| periodes | annee, nom, debut, fin, cloture |
| niveaux | nom |
| filieres | nom |
| classes | annee, niveau, filiere?, nom |
| matieres | code, nom |
| inscriptions | eleve, classe, entree, statut |
| affectations | enseignant, classe, matiere, coefficient |
| salles | numero, capacite |
| seances | affectation, salle, debut, fin, annulee |
| evaluations | affectation, periode, titre, type, jour, coefficient, bareme |
| notes | evaluation, inscription, valeur |
| absences | seance, inscription, statut, justification? |
| bulletins | inscription, periode, statut |
| ressources | affectation, titre, type, consignes?, echeance?, fichier? |

PUT /evaluations/{id}/notes et PUT /seances/{id}/absences enregistrent une liste dans une transaction. Envoyer l’id de ligne pour une correction. Exemple de saisie de notes pour deux inscriptions existantes.

```json
[{"inscription":1,"valeur":14},{"inscription":2,"valeur":16.5}]
```

Les ressources acceptent fichier encodé en base64. GET /ressources/{id}/fichier télécharge le document. DELETE /ressources/{id} retire le support de son enseignant.

## Portée des accès

L’administration gère la structure et consulte les activités pédagogiques. Les enseignants modifient évaluations, notes, présences et ressources de leurs affectations. Les élèves consultent leurs résultats individuels et les cours des classes actives. Les référentiels année, période, niveau, filière, salle et matière sont lisibles par les comptes actifs.

## Calcul

Chaque note est convertie sur 20, pondérée par le coefficient de l’évaluation, puis regroupée par affectation. La moyenne de chaque affectation est pondérée par son coefficient. La moyenne générale est arrondie au centième, demi vers le haut. Les notes absentes sont exclues. Une période sans note ne produit aucun bulletin.
