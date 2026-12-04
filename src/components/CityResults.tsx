import { formatCityLabel } from '../lib/format';
import type { City } from '../types/weather';

interface CityResultsProps {
  cities: City[];
  onSelect: (city: City) => void;
}

export default function CityResults({ cities, onSelect }: CityResultsProps) {
  return (
    <section aria-label="Cidades encontradas" className="glass mb-6 p-4 sm:p-6">
      <h2 className="mb-3 font-semibold">Cidades encontradas</h2>
      <ul className="space-y-2">
        {cities.slice(0, 5).map((city) => (
          <li key={city.id} className="min-w-0">
            <button
              type="button"
              onClick={() => onSelect(city)}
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
