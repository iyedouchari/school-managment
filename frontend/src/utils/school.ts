import type { Data, Session } from '../api/axiosClient'

export type Row = { id: number; [key: string]: any }
export type Rows = Record<string, Row[]>
export const date = (value?: string) =>
  value ? value.slice(0, 10).split('-').reverse().join('/') : '—'
export const time = (value?: string) => value?.slice(11, 16) || '—'
export const today = () =>
  new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
export const number = (x: number) =>
  Number.isFinite(x)
    ? x.toLocaleString('fr-FR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : '—'
export const score = (x: number) =>
  Number.isFinite(x) ? number(x) + ' / 20' : '—'
export const mean = (xs: number[]) =>
  xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN
export const rate = (a: number, b: number) =>
  b ? Math.round((1000 * a) / b) / 10 + ' %' : '—'
export const full = (x?: Row) => (x ? x.prenom + ' ' + x.nom : '—')
export const match = (q: string, ...v: unknown[]) =>
  v.join(' ').toLowerCase().includes(q.trim().toLowerCase())
export const mention = (n: number) =>
  !Number.isFinite(n)
    ? '—'
    : n >= 16
      ? 'Très bien'
      : n >= 14
        ? 'Bien'
        : n >= 12
          ? 'Assez bien'
          : n >= 10
            ? 'Passable'
            : 'À renforcer'
export const latest = (rows: Row[], key: string) =>
  [...rows].sort((a, b) => String(b[key]).localeCompare(String(a[key])))
export function school(data: Data, session: Session) {
  const d = data as Rows
  const lookup = Object.fromEntries(
    Object.entries(d).map(([name, rows]) => [
      name,
      new Map(rows.map((row) => [row.id, row])),
    ]),
  )
  const get = (type: string, id: number) => lookup[type]?.get(id)
  const name = (type: string, id: number) => get(type, id)?.nom || '—'
  const subject = (a?: Row) => name('matieres', a?.matiere)
  const teacher = (a?: Row) => a?.archiveTeacher ?? full(get('enseignants', a?.enseignant))
  const group = (a?: Row) => name('classes', a?.classe)
  const student = (r: Row) =>
    get('eleves', get('inscriptions', r.inscription)?.eleve)
  const gradeCourses = new Map(d.affectations.map((a) => [a.id, a]))
  for (const { archive } of d.notes) {
    if (archive && !gradeCourses.has(archive.cours.id))
      gradeCourses.set(archive.cours.id, { ...archive.cours, archiveTeacher: archive.enseignant })
  }
  const course = (r?: Row) => gradeCourses.get(r?.affectation)
  const room = (s?: Row) => get('salles', s?.salle)?.numero || '—'
  const ev = (n: Row): Row | undefined => get('evaluations', n.evaluation) ?? n.archive?.evaluation
  const lesson = (r: Row) => get('seances', r.seance)
  const active = d.inscriptions.filter((i) => i.statut === 'ACTIVE')
  const roster = (a?: Row) => active.filter((x) => x.classe === a?.classe)
  const lessons = d.seances
    .filter((s) => !s.annulee)
    .sort((a, b) => a.debut.localeCompare(b.debut))
  const upcoming = lessons.filter((s) => new Date(s.fin) > new Date())
  const attendance = d.absences.filter((r) => !r.annulee)
  const presence = (rs: Row[]) =>
    rate(rs.filter((a) => a.statut !== 'ABSENT' && a.statut !== 'JUSTIFIE').length, rs.length)
  const period = (id: number) => name('periodes', id)
  const notes = d.notes.filter((n) => ev(n))
  const normal = (n: Row) => (n.valeur * 20) / ev(n)!.bareme
  const grades = (id?: number, p?: number, aid?: number) =>
    notes.filter(
      (n) =>
        (!id || n.inscription === id) &&
        (!p || ev(n)?.periode === p) &&
        (!aid || ev(n)?.affectation === aid),
    )
  function average(ns: Row[]) {
    let sum = 0,
      weights = 0
    const bins = new Map<
      number,
      { total: number; weight: number; coef: number }
    >()
    for (const n of ns) {
      const e = ev(n)!
      const bin = bins.get(e.affectation) ?? {
        total: 0,
        weight: 0,
        coef: course(e)?.coefficient || 1,
      }
      bin.total += normal(n) * e.coefficient
      bin.weight += e.coefficient
      bins.set(e.affectation, bin)
    }
    bins.forEach((b) => {
      sum += (b.total / b.weight) * b.coef
      weights += b.coef
    })
    return sum / weights
  }
  const averages = (ns: Row[]) =>
    Array.from(new Set(ns.map((n) => n.inscription))).map((id) =>
      average(ns.filter((n) => n.inscription === id)),
    )
  const me = (session.user.role === 'ELEVE' ? d.eleves : d.enseignants).find(
    (r) => r.utilisateur === session.user.id,
  )
  const profile = me ? full(me) : session.user.email
  const current = d.periodes.find((r) => r.debut <= today() && r.fin >= today())
  const pending = (e: Row) =>
    roster(course(e)).filter(
      (i) =>
        !notes.some((n) => n.evaluation === e.id && n.inscription === i.id),
    ).length
  const hours = (a: Row) => {
    const now = new Date()
    now.setDate(now.getDate() - ((now.getDay() + 6) % 7))
    now.setHours(0, 0, 0, 0)
    const end = new Date(now)
    end.setDate(end.getDate() + 7)
    return lessons
      .filter(
        (s) =>
          s.affectation === a.id &&
          new Date(s.debut) >= now &&
          new Date(s.debut) < end,
      )
      .reduce(
        (t, s) => t + (Date.parse(s.fin) - Date.parse(s.debut)) / 3600000,
        0,
      )
  }
  return {
    d,
    get,
    name,
    subject,
    teacher,
    group,
    student,
    course,
    room,
    ev,
    lesson,
    active,
    roster,
    lessons,
    upcoming,
    attendance,
    presence,
    period,
    notes,
    normal,
    grades,
    gradeCourses: [...gradeCourses.values()],
    average,
    averages,
    me,
    profile,
    current,
    pending,
    hours,
  }
}
