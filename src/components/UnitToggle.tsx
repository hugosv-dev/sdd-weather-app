import type { Unit } from '../types/weather';

interface UnitToggleProps {
  unit: Unit;
  onChange: (unit: Unit) => void;
}

export default function UnitToggle({ unit, onChange }: UnitToggleProps) {
  return (
    <div
      role="group"
      aria-label="Unidade de temperatura"
      className="inline-flex w-fit rounded-lg border border-white/20 bg-white/5 p-1 backdrop-blur-md"
    >
      {(['celsius', 'fahrenheit'] as const).map((value) => (
        <button
          key={value}
          type="button"
          aria-label={value === 'celsius' ? 'Celsius' : 'Fahrenheit'}
          aria-pressed={unit === value}
          className={`min-h-11 min-w-11 rounded-md px-3 text-sm font-semibold transition ${
            unit === value ? 'bg-accent-500 text-white' : 'text-slate-200 hover:bg-white/10'
          }`}
          onClick={() => onChange(value)}
        >
          {value === 'celsius' ? '°C' : '°F'}
        </button>
      ))}
    </div>
  );
}
