# Page test checklist

Double-click Test School.cmd and wait for Demo ready. The demo uses the built frontend and a separate in-memory database. Sign in as the matching role before testing each section. Use the same tab or sign in again when opening a new tab. Password for all three demo accounts is Campus-Local-2026.

P1 has a published report (ID 1). P2 has a draft (ID 2). Try editing the P2 grade at /enseignant/evaluations/2/notes, then publish [report 2](http://127.0.0.1:5174/admin/bulletins/2) as administrator and check [the student copy](http://127.0.0.1:5174/eleve/bulletins/2). Restart the demo to reset records.

## admin · admin@school.local

- [ ] [/admin/dashboard](http://127.0.0.1:5174/admin/dashboard)
- [ ] [/admin/notes](http://127.0.0.1:5174/admin/notes)
- [ ] [/admin/notes/1](http://127.0.0.1:5174/admin/notes/1)
- [ ] [/admin/absences](http://127.0.0.1:5174/admin/absences)
- [ ] [/admin/bulletins](http://127.0.0.1:5174/admin/bulletins)
- [ ] [/admin/bulletins/1](http://127.0.0.1:5174/admin/bulletins/1)

## enseignant · teacher@school.local

- [ ] [/enseignant/dashboard](http://127.0.0.1:5174/enseignant/dashboard)
- [ ] [/enseignant/mes-classes](http://127.0.0.1:5174/enseignant/mes-classes)
- [ ] [/enseignant/mes-classes/1](http://127.0.0.1:5174/enseignant/mes-classes/1)
- [ ] [/enseignant/mes-matieres](http://127.0.0.1:5174/enseignant/mes-matieres)
- [ ] [/enseignant/evaluations](http://127.0.0.1:5174/enseignant/evaluations)
- [ ] [/enseignant/evaluations/nouvelle](http://127.0.0.1:5174/enseignant/evaluations/nouvelle)
- [ ] [/enseignant/evaluations/1/modifier](http://127.0.0.1:5174/enseignant/evaluations/1/modifier)
- [ ] [/enseignant/evaluations/1/notes](http://127.0.0.1:5174/enseignant/evaluations/1/notes)
- [ ] [/enseignant/absences](http://127.0.0.1:5174/enseignant/absences)
- [ ] [/enseignant/absences/1](http://127.0.0.1:5174/enseignant/absences/1)
- [ ] [/enseignant/ressources](http://127.0.0.1:5174/enseignant/ressources)
- [ ] [/enseignant/devoirs](http://127.0.0.1:5174/enseignant/devoirs)

## eleve · student@school.local

- [ ] [/eleve/dashboard](http://127.0.0.1:5174/eleve/dashboard)
- [ ] [/eleve/matieres](http://127.0.0.1:5174/eleve/matieres)
- [ ] [/eleve/notes](http://127.0.0.1:5174/eleve/notes)
- [ ] [/eleve/absences](http://127.0.0.1:5174/eleve/absences)
- [ ] [/eleve/bulletins](http://127.0.0.1:5174/eleve/bulletins)
- [ ] [/eleve/bulletins/1](http://127.0.0.1:5174/eleve/bulletins/1)
- [ ] [/eleve/ressources](http://127.0.0.1:5174/eleve/ressources)
- [ ] [/eleve/devoirs](http://127.0.0.1:5174/eleve/devoirs)
