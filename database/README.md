# SCHOOLJEE | Administration Oracle

Les scripts sont manuels. Les executer uniquement dans la PDB de test explicitement designee par le DBA. Aucune modification de la base reelle sans autorisation ecrite.

## Installation contrelee

1. Sauvegarder avant toute manipulation, meme lors d'une mise a niveau. Verifier le service, le proprietaire et la PDB par SQLcl ou SQL*Plus. Exporter la source a un SCN coherent avec Data Pump, conserver les fichiers BLOB/CLOB et tester la restauration vers un schema distinct. Suspendre les ecritures durant la reprise.
2. Base vide sous le proprietaire SCHOOLJEE, dans database, utiliser `WHENEVER SQLERROR EXIT SQL.SQLCODE ROLLBACK` puis `@schema.sql`. Pour une base SCHOOLJEE V2 existante, comparer les metadonnees avec le SQL V2 livre et executer exclusivement `@upgrade_from_v2.sql`. Resoudre d'abord les annees actives multiples. Les contraintes de remplacement sont validees avant retrait des anciennes. Les DDL Oracle valident implicitement. Apres un echec partiel, examiner chaque colonne avant toute reprise.
3. Utiliser `@seed.sql` puis `@validation.sql` comme proprietaire. La seule ligne technique obligatoire est WRITE_LOCK.ID=1. Le script de test `@test-data.sql` est reserve au test isole. Il revient au point de sauvegarde et peut consommer des identites.
4. Le DBA cree un compte DML distinct et lui attribue CREATE SESSION. Le proprietaire lance `@privileges.sql SCHOOL_APP` en passant le nom du compte applicatif existant. Les droits sont limites aux tables metier et a SELECT, UPDATE sur WRITE_LOCK. Verifier les reles herites. Les scripts et les sauvegardes restent sous le contrele du DBA.
5. Le profil prod Oracle utilise DB_URL, DB_USER, DB_PASSWORD, JWT_SECRET et ADMIN_PASSWORD. Le pool execute ALTER SESSION SET CURRENT_SCHEMA=SCHOOLJEE. Les identites NUMBER sont attribuees par Oracle. Le premier demarrage sur un referentiel sans compte effectue uniquement le bootstrap DML administrateur. Le DBA garde le DDL.
6. Comparer USER_OBJECTS.LAST_DDL_TIME avant et apres demarrage, verifier les 18 identites, les colonnes, les FK et les contreles, puis rejouer les trois profils, les transactions concurrentes, les valeurs decimales, les dates, les CLOB et les BLOB. Redemarrer et verifier les donnees. En cas d'anomalie, conserver le journal de deploiement et restaurer la sauvegarde sur une autre copie contrelee.

## ecarts avec V2

| Objet | V2 | Extension | Justification et effet sur les donnees |
|---|---|---|---|
| UTILISATEUR | EMAIL, PASSWORD_HASH, ACTIF O/N | REVISION, RESET_HASH, RESET_EXPIRATION, NOM, PRENOM | Revocation JWT et recuperation a usage unique, noms avant creation du profil. Revision initiale 0, autres champs facultatifs. |
| ANNEESCOLAIRE, PERIODE | ACTIF sur annee | CLOTURE, index annee active | Verrouiller les saisies independamment de la selection courante. Historique ouvert par defaut a verifier avant mise en production. |
| INSCRIPTION | FK composites et unicite active | CLOTUREE | Archivage compatible avec les statuts V2. |
| SEANCE | Horaire et type | ANNULEE | Conserver les appels lors des annulations. Seances existantes maintenues. |
| AFFECTATION, EVALUATION, NOTE | Precision a deux decimales | NUMBER(14,4) | Garantir les quatre decimales de saisie, elargissement sans arrondi. |
| BULLETIN | MOYENNE, APPRECIATION, DATE_GENERATION | DETAILS et SNAPSHOT CLOB, PUBLICATION DATE | Conservation de la version validee, PDF et dates. Anciennes valeurs absentes conservees a NULL. |
| RESSOURCE | DESCRIPTION, FICHIER_URL | FICHIER BLOB et types SUPPORT, DEVOIR | Telechargement protege et conservation des liens. Une seule copie binaire par ligne. |
| WRITE_LOCK | Aucune ligne toujours presente | ID=1 | Serialiser les contreles de calendrier et les lots quand les collections sont encore vides, meme avec plusieurs serveurs. |

## Anciennes donnees SC_* V4

Conserver les scripts V1 a V4 en historique. Traiter les donnees dans une copie distincte de la cible. Le script de mise a niveau V2 exclut le format SC_*. Exporter les donnees SC dans un espace de travail hors production. Rapprocher les identifiants par email, matricule, code, annee et classe. Sur cible vide, conserver les ID avec les identites BY DEFAULT. En presence de donnees V2, etablir une correspondance par source et par ligne et resoudre manuellement les collisions avant l'import. Ne jamais ecraser les lignes de la cible.

Reporter SC_ANNEE vers ANNEESCOLAIRE. Pour les autres tables, retirer SC_ et appliquer le [dictionnaire Java/SQL](../docs/integration-report.md) en retirant le prefixe C_ des noms source. Ordre recommande : comptes, personnes, annees, periodes, niveaux, filieres, matieres, classes, inscriptions, affectations, salles, seances, evaluations, notes, absences, bulletins et ressources. Convertir ACTIF 1/0 vers O/N. Deriver l'annee de chaque inscription par la classe. Conserver la revision JWT et renouveler la cle de signature apres migration. Faire confirmer l'annee active. Isoler les doublons, conflits d'inscription, champs obligatoires manquants et valeurs trop longues avant import.

Copier les LOB par flux JDBC ou Data Pump. Comparer les tailles, contenus, decomptes par classe et moyennes publiees. En cas de changement d'identifiant, remapper aussi inscription, periode et cles des matieres dans SNAPSHOT. Conserver les hashes compatibles et orienter les autres titulaires vers une recuperation verifiee. Apres import, le DBA realigne les identites avec START WITH LIMIT VALUE sur une version compatible sans ecritures concurrentes. Executer les contreles avant la bascule et conserver la source jusqu'e la recette.

## Essais H2

Sur Windows, compiler avec backend/mvnw.cmd package depuis backend et npm.cmd run build depuis frontend. Depuis la racine, Test School.cmd prepare dans le repertoire temporaire un fichier H2 isole avec database/schema.sql et deux adaptations des index conditionnels. Le serveur ouvre ensuite cette base en lecture/ecriture avec IFEXISTS et validation Hibernate. Fermer par Ctrl+C.

Pour un fichier dev durable, utiliser un dossier de donnees de test vide et un script prepare par le DBA reprenant les adaptations de frontend/demo.mjs. Depuis backend, definir $jar avec le chemin absolu du JAR compile et $sql avec le chemin absolu de la copie SQL adaptee au mode Oracle H2.

```powershell
if (Test-Path data/school.mv.db) { throw 'Base existante, interrompre la preparation' }
java '-Dloader.main=org.h2.tools.RunScript' -cp $jar org.springframework.boot.loader.launch.PropertiesLauncher -url 'jdbc:h2:file:./data/school;MODE=Oracle' -user sa -script $sql
if ($LASTEXITCODE -ne 0) { throw 'Preparation H2 incomplete' }
java -jar $jar
```

Utiliser uniquement le profil dev en boucle locale. Les colonnes generees H2 simulent les deux index conditionnels Oracle. La reprise sur V2 a ete simulee en H2 en adaptant la syntaxe MODIFY et les index, avec conservation des lignes de controle. Les blocs PL/SQL, privileges et essais JDBC Oracle restent a verifier en PDB isolee.
