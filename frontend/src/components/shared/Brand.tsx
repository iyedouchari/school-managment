import { useEffect, useState } from 'react'
import { school } from '../../utils/school'
import { Icon, primary } from './index'
export const brand = (
  <div className="flex items-center gap-gutter-sm font-title text-title-lg">
    <div className="w-8 h-8 rounded bg-light-primary text-white grid place-items-center">
      <Icon name="school" />
    </div>
    EduGestion
  </div>
)
export function Theme() {
  const [dark, set] = useState(localStorage.getItem('theme') === 'dark')
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])
  return (
    <button aria-label="Changer de thème" onClick={() => set(!dark)}>
      <Icon name={dark ? 'light_mode' : 'dark_mode'} />
    </button>
  )
}
