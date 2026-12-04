import { useEffect, useRef, useState } from 'react';
import { getWeather } from '../services/forecast';
import { searchCities as findCities } from '../services/geocoding';
import { ServiceError } from '../services/http';
import type { City, SearchState, UseWeatherResult, WeatherState } from '../types/weather';

export function useWeather(): UseWeatherResult {
  const [search, setSearch] = useState<SearchState>({ status: 'idle' });
  const [weather, setWeather] = useState<WeatherState>({ status: 'idle' });
  const searchController = useRef<AbortController | null>(null);
  const weatherController = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      searchController.current?.abort();
      weatherController.current?.abort();
      searchController.current = null;
      weatherController.current = null;
    };
  }, []);

  async function loadWeather(city: City): Promise<void> {
    weatherController.current?.abort();
    const controller = new AbortController();
    weatherController.current = controller;
    setWeather({ status: 'loading', city });
    try {
      const data = await getWeather(city, controller.signal);
      if (controller.signal.aborted || weatherController.current !== controller) return;
      setWeather({ status: 'success', city, data });
    } catch (error) {
      if (controller.signal.aborted || weatherController.current !== controller) return;
      if (!(error instanceof ServiceError)) throw error;
      setWeather({ status: 'error', city, error: error.kind });
    }
  }

  async function runSearch(query: string): Promise<void> {
    searchController.current?.abort();
    const controller = new AbortController();
    searchController.current = controller;
    setSearch({ status: 'loading', query });
    try {
      const results = await findCities(query, controller.signal);
      if (controller.signal.aborted || searchController.current !== controller) return;
      if (results.length === 0) {
        setSearch({ status: 'empty', query });
      } else {
        setSearch({ status: 'success', query, results });
        if (results.length === 1) void loadWeather(results[0]);
      }
    } catch (error) {
      if (controller.signal.aborted || searchController.current !== controller) return;
      if (!(error instanceof ServiceError)) throw error;
      setSearch({ status: 'error', query, error: error.kind });
    }
  }

  return {
    search,
    weather,
    searchCities: (query) => void runSearch(query),
    selectCity: (city) => void loadWeather(city),
    retrySearch: () => {
      if (search.status === 'error') void runSearch(search.query);
    },
    retryWeather: () => {
      if (weather.status === 'error') void loadWeather(weather.city);
    },
  };
}
