# school managment · Gestion d’établissement scolaire

Une application React en français et une API Spring Boot pour l’administration, les enseignants et les élèves. Le dossier [Architecture et API](docs/architecture.md) décrit le modèle, les accès et les choix de conception.

## Organisation du projet

Les pages 3 et 4 du dossier de conception définissent la structure par fonctionnalité. Ouvrir ce dossier dans l’IDE pour voir les deux applications côte à côte.

- [Backend](backend/src/main/java/com/school/management/) — modules Spring Boot, dont [eleve](backend/src/main/java/com/school/management/eleve/), [auth](backend/src/main/java/com/school/management/auth/) et [dashboard](backend/src/main/java/com/school/management/dashboard/).
- [Frontend](frontend/src/) — [features](frontend/src/features/), [pages](frontend/src/pages/), [layouts](frontend/src/layouts/), [routes](frontend/src/routes/), [context](frontend/src/context/) et [providers](frontend/src/providers/).
- [Documentation](docs/architecture.md) — responsabilités des couches, modèle relationnel et contrats HTTP.

## Démarrage local sous Windows

**Database First**. Preparer la base SCHOOLJEE manuellement avant le premier demarrage. Suivre [la procedure Oracle et H2](database/README.md) et [le rapport de validation](docs/integration-report.md).

Double-cliquer sur **Start School Managment.cmd** pour lancer les deux services. Attendre le démarrage de Spring Boot puis ouvrir http://127.0.0.1:5173. Après une modification du backend, reconstruire le JAR avec le wrapper Maven fourni. Aucun Maven global requis.

Pour démarrer manuellement, utiliser un JDK 17 ou supérieur et Node.js 22.12+ ou supérieur. Depuis la racine, ouvrir deux terminaux PowerShell.

```powershell
Set-Location backend
.\mvnw.cmd package
java -jar target/school-managment-1.1.0.jar
```

Dans le second terminal, depuis la racine du projet, lancer le client.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Ouvrir [le portail](http://127.0.0.1:5173). Vite transfère les requêtes /api vers le port 8080. Le profil dev écoute sur la boucle locale et conserve les données H2 dans backend/data si le serveur démarre depuis backend. Arrêter chaque processus avec Ctrl+C.

Sur une base locale vide, utiliser **admin@school.local** et **Campus-Local-2026**. Utiliser ADMIN_PASSWORD avant la première initialisation pour choisir un autre mot de passe local. Les variables ADMIN_EMAIL et ADMIN_PASSWORD s’appliquent lors de la création initiale. Le JWT de développement expire après une heure et sa clé est régénérée au démarrage. La session reste active dans l’onglet après actualisation.

Les écrans EduGestion reprennent les exports Stitch. Voir [les routes et leurs sources](docs/stitch.md).

## Tester le parcours pédagogique

Pour une démonstration isolée, compiler les deux projets puis lancer **Test School.cmd**. Cette commande de test prépare explicitement une copie H2 temporaire du script database/schema.sql. Le serveur valide ensuite ce schéma. Voir [les comptes de test](Test%20Pages.md).

Le menu Gestion scolaire du compte ADMIN donne accès aux comptes, aux classes et aux inscriptions.

## Oracle et déploiement

Faire préparer le schéma SCHOOLJEE par le DBA. Limiter le compte applicatif aux droits DML. Avec le profil prod, fournir DB_URL, DB_USER, DB_PASSWORD, ADMIN_EMAIL, ADMIN_PASSWORD et JWT_SECRET (au moins 32 octets). Voir le [rapport de validation](docs/integration-report.md).

Construire le frontend avec `npm.cmd run build` dans frontend. Servir dist derrière HTTPS avec repli sur index.html pour les routes React et transfert de /api au serveur Java de même origine. Prévoir sauvegardes et test de restauration avant usage réel.

## Vérifications et limites

- `.\mvnw.cmd test` dans backend exécute le scénario HTTP sur H2 en mode Oracle. Il couvre les trois rôles, l’inscription en classe, les conflits, le barème et la publication.
- `npm.cmd run build` vérifie TypeScript et compile la SPA.
- Les listes utilisent une recherche textuelle et un tri par colonne. Le planning est tabulaire. Les bulletins sont consultables à l’écran. Ouvrir un bulletin puis Imprimer / PDF pour enregistrer un PDF avec le navigateur.
- Le client charge toutes les pages autorisées. L’API filtre plusieurs collections en mémoire et sérialise les écritures scolaires avec un verrou SQL. Optimiser ces accès et tester la charge avant une exploitation à grande échelle.
- Les fichiers PDF sont contrôlés par taille et signature initiale. Prévoir une analyse antivirus et des limites de requête au proxy avant exposition publique.

## Validation locale

Depuis backend, exécuter `.\mvnw.cmd package`. Depuis frontend, lancer `npm.cmd ci`, `node --test tests/*.test.mjs` puis `npm.cmd run build`. Les contrats React utilisent les reponses generees par Maven. Pour une base temporaire isolee, lancer `Test School.cmd` depuis la racine. Pour le profil Oracle et la reprise V2, voir [database/README.md](database/README.md).
