import { SELECT_CLASS } from '@/components/shared';
import type { SchoolYear } from './types';

interface SchoolYearSelectorProps {
  schoolYears: SchoolYear[];
  currentId: string;
  onChange: (id: string) => void;
}

export function SchoolYearSelector({
  schoolYears,
  currentId,
  onChange,
}: SchoolYearSelectorProps) {
  return (
    <label className="inline-flex items-center gap-2">
      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
        Année :
      </span>
      <select
        value={currentId}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Année scolaire active"
        className={SELECT_CLASS}
      >
        {schoolYears.map((year) => (
          <option key={year.id} value={year.id}>
            {year.label} ({year.status})
          </option>
        ))}
      </select>
    </label>
  );
}
