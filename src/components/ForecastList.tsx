import { formatDayLabel, formatPrecipitation, formatWindSpeed } from '../lib/format';
import { formatTemperature } from '../lib/units';
import { describeWeatherCode, weatherSymbol } from '../lib/weatherCodes';
import type { ForecastDay, Unit } from '../types/weather';

interface ForecastListProps {
  days: ForecastDay[];
  unit: Unit;
}

export default function ForecastList({ days, unit }: ForecastListProps) {
  return (
    <section aria-label="Previsão de 5 dias" className="mt-8">
      <h2 className="mb-4 text-xl font-semibold">Previsão de 5 dias</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {days.slice(0, 5).map((day, index) => (
          <li key={day.date} className="glass min-w-0 p-3 sm:p-4">
            <h3 className="font-semibold">{formatDayLabel(day.date, index)}</h3>
            <span aria-hidden="true" className="my-3 block text-4xl text-sun">
              {weatherSymbol(day.weatherCode)}
            </span>
            <p className="min-h-12 break-words text-sm text-slate-200">
              {describeWeatherCode(day.weatherCode)}
            </p>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="text-slate-300">Máxima</dt>
                <dd className="text-xl font-semibold">
                  {formatTemperature(day.maxTemperatureC, unit)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-300">Mínima</dt>
                <dd className="text-lg">{formatTemperature(day.minTemperatureC, unit)}</dd>
              </div>
              <div>
                <dt className="text-slate-300">Precipitação total</dt>
                <dd>{formatPrecipitation(day.precipitationSumMm)}</dd>
              </div>
              <div>
                <dt className="text-slate-300">Vento máximo</dt>
                <dd>{formatWindSpeed(day.windSpeedMaxKmh)}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </section>
  );
}
