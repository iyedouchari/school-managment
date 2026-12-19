import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
test('Only the 25 requested routes and the administrator dashboard are active', () => {
  const source = readFileSync(
    new URL('../src/routes/AppRoutes.tsx', import.meta.url),
    'utf8',
  )
  const routes = [
    ...source.matchAll(/['"]((?:admin|enseignant|eleve)\/[^'"]+)['"]/g),
  ].map((m) => m[1])
  assert.deepEqual(
    routes.sort(),
    [
      'admin/notes',
      'admin/notes/:eleveId',
      'admin/absences',
      'admin/bulletins',
      'admin/bulletins/:id',
      'admin/dashboard',
      'enseignant/dashboard',
      'enseignant/mes-classes',
      'enseignant/mes-classes/:id',
      'enseignant/mes-matieres',
      'enseignant/evaluations',
      'enseignant/evaluations/nouvelle',
      'enseignant/evaluations/:id/modifier',
      'enseignant/evaluations/:id/notes',
      'enseignant/absences',
      'enseignant/absences/:seanceId',
      'enseignant/ressources',
      'enseignant/devoirs',
      'eleve/dashboard',
      'eleve/matieres',
      'eleve/notes',
      'eleve/absences',
      'eleve/bulletins',
      'eleve/bulletins/:id',
      'eleve/ressources',
      'eleve/devoirs',
    ].sort(),
  )
})
