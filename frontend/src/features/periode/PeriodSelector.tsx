import { SELECT_CLASS } from '@/components/shared';
import type { AcademicPeriod } from './types';

interface PeriodSelectorProps {
  periods: AcademicPeriod[];
  currentId: string;
  onChange: (id: string) => void;
}

export function PeriodSelector({ periods, currentId, onChange }: PeriodSelectorProps) {
  return (
    <label className="inline-flex items-center gap-2">
      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
        Période :
      </span>
      <select
        value={currentId}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Période académique active"
        className={SELECT_CLASS}
      >
        {periods.map((period) => (
          <option key={period.id} value={period.id}>
            {period.label}
          </option>
        ))}
      </select>
    </label>
  );
}
