import { useId, useRef, useState } from 'react';
import { formatCityLabel } from '../lib/format';
import type { City } from '../types/weather';

interface CityResultsProps {
  cities: City[];
  onSelect: (city: City) => void;
}

export default function CityResults({ cities, onSelect }: CityResultsProps) {
  const [selection, setSelection] = useState({ cities, expanded: cities.length > 1 });
  const expanded = selection.cities === cities ? selection.expanded : cities.length > 1;
  const id = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  return (
    <section aria-label="Cidades encontradas" className="glass mb-6 p-4">
      <h2>
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setSelection({ cities, expanded: !expanded })}
          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-2 text-left font-semibold hover:bg-white/5"
        >
          <span>Cidades encontradas ({cities.length})</span>
          <span aria-hidden="true">{expanded ? '−' : '+'}</span>
        </button>
      </h2>
      <ul id={id} hidden={!expanded} className="mt-3 space-y-2">
        {cities.slice(0, 5).map((city) => (
          <li key={city.id} className="min-w-0">
            <button
              type="button"
              onClick={() => {
                onSelect(city);
                setSelection({ cities, expanded: false });
                toggleRef.current?.focus();
              }}
              className="button-secondary w-full break-words text-left"
            >
              {formatCityLabel(city)}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
