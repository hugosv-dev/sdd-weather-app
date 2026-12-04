import { useState } from 'react';
import Attribution from './components/Attribution';
import CityResults from './components/CityResults';
import SearchForm from './components/SearchForm';
import StatusMessage from './components/StatusMessage';
import UnitToggle from './components/UnitToggle';
import WeatherPanel from './components/WeatherPanel';
import { useWeather } from './hooks/useWeather';
import { errorMessage } from './lib/errorMessages';
import type { Unit } from './types/weather';

export default function App() {
  const [unit, setUnit] = useState<Unit>('celsius');
  const { search, weather, searchCities, selectCity, retrySearch, retryWeather } = useWeather();

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="flex items-center gap-2 text-lg font-bold">
            <span aria-hidden="true" className="text-2xl">
              ☀️
            </span>
            WeatherView
          </h1>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <SearchForm onSearch={searchCities} />
            <UnitToggle unit={unit} onChange={setUnit} />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="space-y-3">
          {search.status === 'idle' && weather.status === 'idle' && (
            <StatusMessage kind="status" message="Busque uma cidade para ver o clima." />
          )}
          {search.status === 'loading' && (
            <StatusMessage kind="status" message="Buscando cidades…" />
          )}
          {search.status === 'empty' && (
            <StatusMessage kind="status" message="Nenhuma cidade encontrada." />
          )}
          {search.status === 'error' && (
            <StatusMessage
              kind="error"
              message={errorMessage(search.error)}
              onRetry={retrySearch}
            />
          )}
        </div>
        {search.status === 'success' && (
          <CityResults cities={search.results} onSelect={selectCity} />
        )}
        <WeatherPanel weather={weather} unit={unit} onRetry={retryWeather} />
        <Attribution />
      </main>
    </div>
  );
}
