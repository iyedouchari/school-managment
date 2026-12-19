import { Icon } from './index'
import t from '../../assets/stitch/tokens.json'
export function Search({
  q,
  set,
  placeholder = 'Rechercher…',
}: {
  q: string
  set: (v: string) => void
  placeholder?: string
}) {
  return (
    <div className="relative">
      <span className="absolute left-3 top-2.5">
        <Icon name="search" />
      </span>
      <input
        className={t.field + ' pl-9'}
        type="search"
        aria-label={placeholder}
        value={q}
        placeholder={placeholder}
        onChange={(e) => set(e.target.value)}
      />
    </div>
  )
}
