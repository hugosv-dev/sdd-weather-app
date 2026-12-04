import {
  formatCityLabel,
  formatPercent,
  formatPrecipitation,
  formatPressure,
  formatWindSpeed,
} from '../lib/format';
import { formatTemperature } from '../lib/units';
import { describeWeatherCode, weatherSymbol } from '../lib/weatherCodes';
import type { City, CurrentWeather, Unit } from '../types/weather';

interface CurrentWeatherCardProps {
  city: City;
  current: CurrentWeather | null;
  unit: Unit;
}

export default function CurrentWeatherCard({ city, current, unit }: CurrentWeatherCardProps) {
  const code = current?.weatherCode ?? null;
  const location = [city.admin1, city.country].filter(Boolean).join(', ');
  const metrics = [
    ['💧', 'Umidade', formatPercent(current?.humidityPercent ?? null)],
    ['💨', 'Vento', formatWindSpeed(current?.windSpeedKmh ?? null)],
    ['🌧️', 'Precipitação', formatPrecipitation(current?.precipitationMm ?? null)],
    ['📊', 'Pressão', formatPressure(current?.pressureHpa ?? null)],
  ];

  return (
    <section aria-label="Clima atual" className="glass overflow-hidden p-6 md:p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <h2
            aria-label={formatCityLabel(city)}
            className="break-words text-2xl font-bold md:text-3xl"
          >
            {city.name}
          </h2>
          {location && <p className="break-words text-slate-300">{location}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <span aria-hidden="true" className="text-6xl">
              {weatherSymbol(code)}
            </span>
            <p className="text-6xl font-light tracking-tight md:text-7xl">
              {formatTemperature(current?.temperatureC ?? null, unit)}
            </p>
          </div>
          <p className="mt-2 text-slate-200">{describeWeatherCode(code)}</p>
        </div>
        <dl className="grid grid-cols-2 gap-3 md:min-w-72">
          {metrics.map(([icon, label, value]) => (
            <div
              key={label}
              className="flex min-w-0 items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-3 backdrop-blur-md sm:px-4"
            >
              <span aria-hidden="true" className="text-xl">
                {icon}
              </span>
              <div className="min-w-0">
                <dt className="text-xs text-slate-300">{label}</dt>
                <dd className="break-words font-semibold">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
