import type { Unit } from '../types/weather';

interface UnitToggleProps {
  unit: Unit;
  onChange: (unit: Unit) => void;
}

export default function UnitToggle({ unit, onChange }: UnitToggleProps) {
  return (
    <div role="group" aria-label="Unidade de temperatura" className="flex gap-2">
      {(['celsius', 'fahrenheit'] as const).map((value) => (
        <button
          key={value}
          type="button"
          aria-label={value === 'celsius' ? 'Celsius' : 'Fahrenheit'}
          aria-pressed={unit === value}
          className={unit === value ? 'button-primary' : 'button-secondary'}
          onClick={() => onChange(value)}
        >
          {value === 'celsius' ? '°C' : '°F'}
        </button>
      ))}
    </div>
  );
}
