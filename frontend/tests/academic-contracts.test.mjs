// Run the Maven tests first to refresh these synthetic MockMvc responses.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { evaluationSchema } from '../src/features/evaluation/schemas/evaluation.schema.ts'
import { absenceSchema } from '../src/features/absence/schemas/absence.schema.ts'
import { createServer } from 'vite'
import { bulletinSchema } from '../src/features/bulletin/schemas/bulletin.schema.ts'
import { ressourceSchema } from '../src/features/ressource/schemas/ressource.schema.ts'
import { dashboardSchema, summarySchema, subjectSchema } from '../src/features/dashboard/schemas/dashboard.schema.ts'

const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const { noteSchema } = await vite.ssrLoadModule('/src/features/note/schemas/note.schema.ts')
await vite.close()

const file = new URL('../../backend/target/react-contracts.json', import.meta.url)
const samples = JSON.parse(readFileSync(file, 'utf8'))
for (const role of ['admin', 'teacher', 'student']) {
  test(role + ' academic responses match React schemas', () => {
    const data = samples[role]
    evaluationSchema.array().nonempty().parse(data.evaluations)
    noteSchema.array().nonempty().parse(data.notes)
    absenceSchema.array().nonempty().parse(data.absences)
    dashboardSchema.parse(data['me/dashboard'])
    for (const resource of ressourceSchema.array().nonempty().parse(data.ressources)) {
      assert.equal(resource.document, true)
      assert.ok(!('fichier' in resource))
    }
    for (const report of bulletinSchema.array().nonempty().parse(data.bulletins)) {
      const snapshot = JSON.parse(report.snapshot)
      if (role === 'teacher') {
        assert.equal(report.moyenne, null)
        assert.deepEqual(Object.keys(snapshot.subjects), ['1'])
        subjectSchema.parse(snapshot.subjects['1'])
      } else {
        assert.equal(typeof report.moyenne, 'number')
        summarySchema.parse(snapshot)
      }
    }
  })
}
test('student statistics and teacher contacts', () => {
  summarySchema.array().nonempty().parse(samples.stats)
  assert.equal(samples.contacts['1'], 'student@school.local')
})

test('closed enrollment keeps the grade scale and subject', () => {
  const file = new URL('../../backend/target/archived-notes.json', import.meta.url)
  const [mark] = noteSchema.array().parse(JSON.parse(readFileSync(file, 'utf8')))
  assert.equal(mark.archive.evaluation.bareme, 10)
  assert.equal(mark.archive.cours.matiere, 1)
  assert.equal(mark.valeur, 0)
})

test('SCHOOLJEE attendance, validated reports and linked materials', () => {
  const read = (name) => JSON.parse(readFileSync(new URL(
    '../../backend/target/' + name + '.json', import.meta.url), 'utf8'))
  const { attendance, totals, resource } = read('schooljee-contracts')
  assert.equal(absenceSchema.parse(attendance).statut, 'JUSTIFIE')
  assert.equal(dashboardSchema.parse(totals).justifiees, 1)
  assert.equal(ressourceSchema.parse(resource).type, 'EXERCICE')
  assert.equal(resource.fichierUrl, 'https://example.org/guide')
  const report = bulletinSchema.parse(read('validated-report'))
  assert.equal(report.statut, 'VALIDE')
  assert.ok(report.dateGeneration)
  assert.equal(report.publication, null)
})
