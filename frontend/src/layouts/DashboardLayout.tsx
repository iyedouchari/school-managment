import { useEffect, useState, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { type Session, type Data } from '../api/axiosClient'
import { school } from '../utils/school'
import {
  Context,
  Icon,
  t,
  design,
  muted,
  primary,
  Empty,
} from '../components/shared'
import { navigation } from '../routes/navigation'
import { Sidebar } from '../components/shared/Sidebar'
import { Theme } from '../components/shared/Brand'
import { AppRoutes } from '../routes/AppRoutes'
import { useSchoolData } from '../hooks/useSchoolData'
export function DashboardLayout({
  session,
  exit,
  screenId,
}: {
  screenId: number
  session: Session
  exit: () => void
}) {
  const role = session.user.role.toLowerCase(),
    base = '/' + role + '/',
    loc = useLocation()
  const [data, set] = useState<Data>(),
    [busy, wait] = useState(false),
    [msg, notice] = useState(''),
    [error, warn] = useState(''),
    [open, toggle] = useState(false),
    [hide, collapse] = useState(false)
  const load = useSchoolData(session)
  async function refresh() {
    set(await load())
  }
  async function run(job: () => Promise<unknown>, done?: string) {
    wait(true)
    warn('')
    notice('')
    try {
      await job()
      if (done) {
        await refresh()
        notice(done)
      }
    } catch (e) {
      warn((e as Error).message)
    } finally {
      wait(false)
    }
  }
  useEffect(() => {
    run(refresh)
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
    toggle(false)
    warn('')
    notice('')
  }, [loc.pathname])
  const model = useMemo(
    () => (data ? school(data, session) : null),
    [data, session],
  )
  const path = loc.pathname.split('/')[2]
  const roleName = {
    admin: 'Administrateur',
    enseignant: 'Enseignant',
    eleve: 'Élève',
  }[role]
  const menu = navigation[role]
  const label = menu.find((x) => x[0] === path)?.[2] || 'Tableau de bord'
  return (
    <div className="flex min-h-screen">
      <Sidebar
        {...{ open, hide, collapse, toggle, menu, path, base, session, exit }}
      />
      <div className="flex-1 min-w-0 flex flex-col">
        <header className={t.header}>
          <div className="flex gap-3 items-center min-w-0">
            <button
              className={hide ? '' : 'lg:hidden'}
              aria-label="Menu"
              onClick={() => {
                collapse(false)
                toggle(true)
              }}
            >
              <Icon name="menu" />
            </button>
            <span className="truncate">
              <span className={muted + ' hidden md:inline'}>
                Espace {roleName} /{' '}
              </span>
              {label}
            </span>
          </div>
          <div className="flex gap-4 items-center">
            <Theme />
            <div className="flex items-center gap-2">
              <b className="grid place-items-center rounded-full w-9 h-9 bg-light-primary/10 text-light-primary dark:bg-dark-primary/20 dark:text-dark-primary">
                {(model?.profile || session.user.email)
                  .split(' ')
                  .map((x) => x[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </b>
              <div className="hidden sm:block">
                {model?.profile}
                <p className={muted}>{roleName}</p>
              </div>
            </div>
          </div>
        </header>
        <main className={design(screenId).main}>
          {(msg || error) && (
            <p
              role="status"
              className={
                'rounded p-3 ' +
                (error
                  ? 'bg-light-error-container text-light-error'
                  : 'bg-light-secondary-container text-light-on-secondary-container')
              }
            >
              {error || msg}{' '}
              {error && (
                <button onClick={() => run(refresh)}>Actualiser</button>
              )}
            </p>
          )}
          {!model ? (
            !error && <Empty>Chargement…</Empty>
          ) : (
            <Context.Provider value={{ ...model, session, refresh, run, busy }}>
              <AppRoutes role={role} />
            </Context.Provider>
          )}
        </main>
      </div>
    </div>
  )
}
