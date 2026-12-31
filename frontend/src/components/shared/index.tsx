import { type ReactNode as Node, type ComponentProps } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import screens from '../../assets/stitch/screens.json'
import t from '../../assets/stitch/tokens.json'
import { type Row } from '../../utils/school'
import { Button } from '../ui/button'

export { t, Link, useNavigate, useParams }
export const design = (i: number) => screens[String(i) as keyof typeof screens]
export { Context, useSchool } from '../../context/SchoolContext'
export const Icon = ({ name }: { name: string }) => (
  <span aria-hidden className="material-symbols-outlined">
    {name}
  </span>
)
export const muted =
  'text-light-on-surface-variant dark:text-dark-on-surface-variant text-body-sm'
export const primary =
  'text-light-primary dark:text-dark-primary font-label text-label-md'
export function Action({
  to,
  icon,
  children,
  outline,
  className = '',
  ...props
}: ComponentProps<'button'> & {
  to?: string
  icon?: string
  outline?: boolean
}) {
  const c =
    (outline
      ? 'border border-light-outline-variant dark:border-dark-outline-variant rounded px-4 py-2 flex items-center gap-1 whitespace-nowrap shrink-0 ' +
        primary
      : t.button + ' whitespace-nowrap shrink-0') +
    (className ? ' ' + className : '')
  const content = (
    <>
      {icon && <Icon name={icon} />}
      {children}
    </>
  )
  return to ? (
    <Link className={c} to={to}>
      {content}
    </Link>
  ) : (
    <Button
      variant="ghost"
      className={c + (outline ? ' stitch-outline' : ' stitch-action')}
      {...props}
    >
      {content}
    </Button>
  )
}
export function Heading({
  i,
  title,
  sub,
  children,
}: {
  i: number
  title?: string
  sub?: Node
  children?: Node
}) {
  const s = design(i)
  return (
    <div className={s.sections[0]}>
      <div>
        <h1 className={t.heading}>{title || s.title}</h1>
        <p className={t.subtitle}>{sub}</p>
      </div>
      {children && (
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {children}
        </div>
      )}
    </div>
  )
}
export function Panel({
  title,
  children,
  extra,
  className = '',
}: {
  title?: Node
  children: Node
  extra?: Node
  className?: string
}) {
  return (
    <section className={t.panel + ' ' + className}>
      {(title || extra) && (
        <div className="flex flex-wrap justify-between gap-3 items-center">
          <h2 className={t.h2}>{title}</h2>
          {extra}
        </div>
      )}
      {children}
    </section>
  )
}
export function Stats({
  i,
  items,
}: {
  i: number
  items: [Node, Node?, string?][]
}) {
  const s = design(i)
  return (
    <section className={s.sections[1]}>
      {items.map(([v, h, label], j) => {
        const [title, icon, style] = s.metrics[j] || []
        return (
          <article key={j} className={s.articles[j] || t.panel}>
            <div className="flex items-center justify-between gap-2">
              <span className={'font-label text-label-md ' + muted}>
                {label || title}
              </span>
              <span aria-hidden className={style}>
                {icon}
              </span>
            </div>
            <p className="font-headline text-headline-lg tabular-nums">{v}</p>
            {h && <span className={muted}>{h}</span>}
          </article>
        )
      })}
    </section>
  )
}
export function Empty({
  children = 'Aucune donnée disponible.',
}: {
  children?: Node
}) {
  return <p className={'py-5 text-center ' + muted}>{children}</p>
}
export { Table } from './DataTable'
export function Badge({
  children,
  warn = false,
}: {
  children: Node
  warn?: boolean
}) {
  return (
    <span
      className={
        warn
          ? 'rounded-full bg-light-tertiary-container text-light-tertiary px-2 py-1 text-label-sm'
          : t.badge
      }
    >
      {children}
    </span>
  )
}
export { Search } from './SearchBar'
export function Pick({
  rows,
  value,
  set,
  all,
  format,
  required = false,
  disabled = false,
}: {
  rows: Row[]
  value: number
  set: (v: number) => void
  all: string
  format?: (x: Row) => string
  required?: boolean
  disabled?: boolean
}) {
  return (
    <select
      className={t.field}
      value={value || ''}
      aria-label={all}
      disabled={disabled}
      required={required}
      onChange={(e) => set(+e.target.value)}
    >
      <option value="">{all}</option>
      {rows.map((x) => (
        <option key={x.id} value={x.id}>
          {format ? format(x) : x.nom}
        </option>
      ))}
    </select>
  )
}
export function Tabs({
  items,
  value,
  set,
}: {
  items: string[]
  value: number
  set: (i: number) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((x, i) => (
        <button
          type="button"
          aria-pressed={value === i}
          className={i === value ? t.active : t.link}
          onClick={() => set(i)}
          key={x}
        >
          {x}
        </button>
      ))}
    </div>
  )
}
export function Field({ label, children }: { label: string; children: Node }) {
  return (
    <label className={t.label + ' grid gap-2'}>
      {label}
      {children}
    </label>
  )
}
export const Pair = ({ children }: { children: Node }) => (
  <div className="grid sm:grid-cols-2 gap-gutter-md">{children}</div>
)
export function Missing() {
  return (
    <Panel title="Élément indisponible">
      <Empty>Ce dossier est introuvable ou inaccessible.</Empty>
      <Link className={primary} to="..">
        Retour
      </Link>
    </Panel>
  )
}
