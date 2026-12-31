import { useNavigate } from 'react-router-dom'
import { type Session } from '../../api/axiosClient'
import { Icon, Link, t, muted } from '.'
import { brand } from './Brand'
import { logout } from '../../features/auth/api/authApi'
export function Sidebar({
  open,
  hide,
  collapse,
  toggle,
  menu,
  path,
  base,
  session,
  exit,
}: {
  open: boolean
  hide: boolean
  collapse: (v: boolean) => void
  toggle: (v: boolean) => void
  menu: string[][]
  path: string
  base: string
  session: Session
  exit: () => void
}) {
  const nav = useNavigate()
  return (
    <>
      {' '}
      {open && (
        <button
          className="fixed inset-0 z-20 bg-black/30 lg:hidden"
          onClick={() => toggle(false)}
          aria-label="Fermer"
        />
      )}
      <aside
        className={
          t.aside +
          ' sidebar ' +
          (open ? 'opened ' : '') +
          (hide ? 'collapsed' : '')
        }
      >
        <div>
          <div className="h-16 px-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            {brand}
            <button
              onClick={() => {
                collapse(true)
                toggle(false)
              }}
              aria-label="Réduire le menu"
            >
              <Icon name="menu_open" />
            </button>
          </div>
          <nav className={t.nav + " overflow-y-auto"}>
            {menu.map(([key, icon, name]) => {
              const selected = path === key
              return icon ? (
                <Link
                  key={key}
                  className={selected ? t.active : t.link}
                  to={base + key}
                >
                  <Icon name={icon} />
                  {name}
                </Link>
              ) : (
                <p
                  key={key}
                  className={
                    'px-3 py-1.5 font-label text-label-sm uppercase ' + muted
                  }
                >
                  {key}
                </p>
              )
            })}
          </nav>
        </div>
        <div className={t.nav}>
          <button
            className={t.link}
            onClick={async () => {
              try {
                await logout(session.token)
              } finally {
                exit()
                nav('/', { replace: true })
              }
            }}
          >
            <Icon name="logout" />
            Déconnexion
          </button>
        </div>
      </aside>
    </>
  )
}
