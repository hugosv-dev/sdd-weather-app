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
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-8">
        <p className="text-sm font-medium uppercase tracking-widest text-accent-400">
          Seu tempo, em um olhar
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Weather App</h1>
        <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-end">
          <SearchForm onSearch={searchCities} />
          <UnitToggle unit={unit} onChange={setUnit} />
        </div>
      </header>
      <main>
        <div className="mb-6 space-y-3">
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
      </main>
      <Attribution />
    </div>
  );
}
