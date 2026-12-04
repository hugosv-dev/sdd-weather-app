import { useState } from 'react';
import Attribution from './components/Attribution';
import CityResults from './components/CityResults';
import DemoControls from './components/DemoControls';
import SearchForm from './components/SearchForm';
import StatusMessage from './components/StatusMessage';
import UnitToggle from './components/UnitToggle';
import WeatherPanel from './components/WeatherPanel';
import { demoWeather, type DemoScenario, findDemoCities, partialWeather } from './fixtures/weather';
import type { City, SearchState, Unit, WeatherState } from './types/weather';

export default function App() {
  const [unit, setUnit] = useState<Unit>('celsius');
  const [scenario, setScenario] = useState<DemoScenario>('complete');
  const [search, setSearch] = useState<SearchState>({ status: 'idle' });
  const [weather, setWeather] = useState<WeatherState>({ status: 'idle' });

  function selectCity(city: City, recovered = false) {
    if (!recovered && scenario === 'weather-loading') {
      setWeather({ status: 'loading', city });
    } else if (!recovered && scenario === 'weather-error') {
      setWeather({ status: 'error', city, error: 'server' });
    } else {
      const data =
        scenario === 'partial'
          ? partialWeather
          : scenario === 'no-current'
            ? { ...demoWeather, current: null }
            : demoWeather;
      setWeather({ status: 'success', city, data });
    }
  }

  function searchCities(query: string, recovered = false) {
    if (!recovered && scenario === 'search-loading') {
      setSearch({ status: 'loading', query });
      return;
    }
    if (!recovered && scenario === 'search-error') {
      setSearch({ status: 'error', query, error: 'network' });
      return;
    }
    const results = scenario === 'empty' ? [] : findDemoCities(query);
    setSearch(results.length ? { status: 'success', query, results } : { status: 'empty', query });
    if (results.length === 1) selectCity(results[0]);
  }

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
        <DemoControls
          scenario={scenario}
          onChange={(value) => {
            setScenario(value);
            setSearch({ status: 'idle' });
            setWeather({ status: 'idle' });
          }}
        />
        <div className="mb-6 space-y-3">
          {search.status === 'idle' && weather.status === 'idle' && (
            <StatusMessage kind="status" message="Busque uma cidade para ver o clima." />
          )}
          {search.status === 'loading' && (
            <>
              <StatusMessage kind="status" message="Buscando cidades…" />
              <button
                type="button"
                className="button-secondary"
                onClick={() => searchCities(search.query, true)}
              >
                Concluir busca simulada
              </button>
            </>
          )}
          {search.status === 'empty' && (
            <StatusMessage kind="status" message="Nenhuma cidade encontrada." />
          )}
          {search.status === 'error' && (
            <StatusMessage
              kind="error"
              message="Sem conexão. Verifique sua internet e tente novamente."
              onRetry={() => searchCities(search.query, true)}
            />
          )}
        </div>
        {search.status === 'success' && (
          <CityResults cities={search.results} onSelect={selectCity} />
        )}
        <WeatherPanel
          weather={weather}
          unit={unit}
          onRetry={() => {
            if (weather.status === 'error') selectCity(weather.city, true);
          }}
        />
        {weather.status === 'loading' && (
          <button
            type="button"
            className="button-secondary mt-4"
            onClick={() => selectCity(weather.city, true)}
          >
            Concluir clima simulado
          </button>
        )}
      </main>
      <Attribution />
    </div>
  );
}
