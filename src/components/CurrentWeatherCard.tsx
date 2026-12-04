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
  const metrics = [
    ['Umidade', formatPercent(current?.humidityPercent ?? null)],
    ['Vento', formatWindSpeed(current?.windSpeedKmh ?? null)],
    ['Pressão', formatPressure(current?.pressureHpa ?? null)],
    ['Precipitação', formatPrecipitation(current?.precipitationMm ?? null)],
  ];

  return (
    <section aria-label="Clima atual" className="glass overflow-hidden p-5 sm:p-8">
      <p className="text-sm font-medium uppercase tracking-widest text-accent-400">Clima atual</p>
      <h2 className="mt-2 break-words text-xl font-semibold sm:text-2xl">
        {formatCityLabel(city)}
      </h2>
      <div className="my-6 flex flex-wrap items-center gap-5">
        <span aria-hidden="true" className="text-6xl text-sun">
          {weatherSymbol(code)}
        </span>
        <p className="text-6xl font-semibold tracking-tighter sm:text-7xl">
          {formatTemperature(current?.temperatureC ?? null, unit)}
        </p>
        <p className="text-lg text-slate-200">{describeWeatherCode(code)}</p>
      </div>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map(([label, value]) => (
          <div key={label} className="min-w-0 rounded-xl bg-night-900/60 p-3 sm:p-4">
            <dt className="text-sm text-slate-300">{label}</dt>
            <dd className="mt-1 break-words text-lg font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
