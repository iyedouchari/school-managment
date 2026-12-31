import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
test('Academic routes and dashboard remain active', () => {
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

test('Administration and profile links match the role router', () => {
  const read = (name) => readFileSync(new URL('../src/routes/' + name, import.meta.url), 'utf8')
  const router = read('AppRoutes.tsx')
  const menu = read('navigation.ts')
  const management = router.split('export const administration = [')[1].split('] as const')[0]
  const paths = Array.from(management.matchAll(/'([^']+)'/g), (m) => m[1])
  assert.equal(new Set(paths).size, 13)
  for (const path of paths) assert.ok(menu.split('enseignant:')[0].includes("['" + path + "'"))
  assert.equal(menu.match(/'profil'/g).length, 3)
  assert.ok(router.includes("role + '/profil'"))
})

test('Legacy account paths use the shared login form and management collections have fields', () => {
  const read = (key) => readFileSync(new URL('../src/' + key, import.meta.url), 'utf8')
  const login = read('features/auth/pages/LoginPage.tsx')
  for (const path of ['/register', '/forgot-password', '/reset-password']) assert.ok(login.includes(path))
  assert.ok(login.includes("api('auth/reset-password'"))
  assert.ok(login.includes("api('auth/register'"))
  assert.ok(login.includes('name="firstName"'))
  assert.ok(login.includes('name="lastName"'))
  assert.ok(login.includes('name="role"'))
  const fields = read('lib/schema.ts')
  for (const name of ['utilisateurs','enseignants','eleves','annees-scolaires','periodes','niveaux',
    'filieres','classes','matieres','salles','inscriptions','affectations','seances'])
    assert.ok(fields.includes(name),name)
})
