import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useWeather } from '../../src/hooks/useWeather';
import { mapForecastResponse, getWeather } from '../../src/services/forecast';
import { searchCities } from '../../src/services/geocoding';
import { ServiceError } from '../../src/services/http';
import type { City, WeatherData } from '../../src/types/weather';
import fixture from '../fixtures/openMeteo.json';

vi.mock('../../src/services/geocoding', () => ({ searchCities: vi.fn() }));
vi.mock('../../src/services/forecast', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/services/forecast')>();
  return { ...original, getWeather: vi.fn() };
});

const city: City = fixture.geocoding.results[0];
const other: City = { ...city, id: 2, name: 'São Paulo' };
const data = mapForecastResponse(fixture.forecast);
const find = vi.mocked(searchCities);
const forecast = vi.mocked(getWeather);

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

beforeEach(() => {
  find.mockReset();
  forecast.mockReset();
  forecast.mockResolvedValue(data);
});

describe('useWeather', () => {
  it('trata zero, um e vários resultados sem selecionar homônimos', async () => {
    find
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([city])
      .mockResolvedValueOnce([city, other]);
    const { result } = renderHook(() => useWeather());

    act(() => result.current.searchCities('vazio'));
    await waitFor(() => expect(result.current.search.status).toBe('empty'));
    expect(forecast).not.toHaveBeenCalled();

    act(() => result.current.searchCities('um'));
    await waitFor(() => expect(result.current.weather.status).toBe('success'));
    expect(forecast).toHaveBeenCalledTimes(1);
    expect(forecast).toHaveBeenCalledWith(city, expect.any(AbortSignal));

    act(() => result.current.searchCities('vários'));
    await waitFor(() => expect(result.current.search.status).toBe('success'));
    expect(result.current.weather).toEqual({ status: 'success', city, data });
    expect(forecast).toHaveBeenCalledTimes(1);
    act(() => result.current.selectCity(other));
    await waitFor(() =>
      expect(result.current.weather).toEqual({ status: 'success', city: other, data }),
    );
  });

  it('repete apenas a consulta que falhou e conserva a cidade', async () => {
    find.mockRejectedValueOnce(new ServiceError('network')).mockResolvedValue([city]);
    forecast.mockRejectedValueOnce(new ServiceError('server')).mockResolvedValue(data);
    const { result } = renderHook(() => useWeather());

    act(() => result.current.searchCities('Curitiba'));
    await waitFor(() => expect(result.current.search.status).toBe('error'));
    act(() => result.current.retrySearch());
    await waitFor(() => expect(result.current.weather.status).toBe('error'));
    expect(find).toHaveBeenCalledTimes(2);
    expect(find.mock.calls[1][0]).toBe('Curitiba');
    expect(result.current.weather).toEqual({ status: 'error', city, error: 'server' });

    act(() => result.current.retryWeather());
    await waitFor(() => expect(result.current.weather.status).toBe('success'));
    expect(find).toHaveBeenCalledTimes(2);
    expect(forecast).toHaveBeenCalledTimes(2);
    expect(forecast.mock.calls[1][0]).toEqual(city);
  });

  it('descarta buscas antigas mesmo quando ignoram o cancelamento', async () => {
    const old = deferred<City[]>();
    const latest = deferred<City[]>();
    find.mockReturnValueOnce(old.promise).mockReturnValueOnce(latest.promise);
    const { result } = renderHook(() => useWeather());
    act(() => result.current.searchCities('antiga'));
    const signal = find.mock.calls[0][1];
    act(() => result.current.searchCities('nova'));
    expect(signal?.aborted).toBe(true);

    await act(async () => latest.resolve([other]));
    await waitFor(() => expect(result.current.weather.status).toBe('success'));
    await act(async () => old.resolve([city]));
    expect(result.current.search).toEqual({ status: 'success', query: 'nova', results: [other] });
    expect(result.current.weather).toEqual({ status: 'success', city: other, data });
    expect(forecast).toHaveBeenCalledTimes(1);
  });

  it('limpa o clima na seleção e descarta previsões antigas', async () => {
    const old = deferred<WeatherData>();
    const latest = deferred<WeatherData>();
    forecast.mockReturnValueOnce(old.promise).mockReturnValueOnce(latest.promise);
    const { result } = renderHook(() => useWeather());
    act(() => result.current.selectCity(city));
    const signal = forecast.mock.calls[0][1];
    act(() => result.current.selectCity(other));
    expect(signal?.aborted).toBe(true);
    expect(result.current.weather).toEqual({ status: 'loading', city: other });
    await act(async () => latest.resolve(data));
    await act(async () => old.resolve(data));
    expect(result.current.weather).toEqual({ status: 'success', city: other, data });
  });

  it('cancela as duas operações ao desmontar', async () => {
    const search = deferred<City[]>();
    const weather = deferred<WeatherData>();
    find.mockReturnValue(search.promise);
    forecast.mockReturnValue(weather.promise);
    const { result, unmount } = renderHook(() => useWeather());
    act(() => {
      result.current.searchCities('cidade');
      result.current.selectCity(city);
    });
    const searchSignal = find.mock.calls[0][1];
    const weatherSignal = forecast.mock.calls[0][1];
    unmount();
    expect(searchSignal?.aborted).toBe(true);
    expect(weatherSignal?.aborted).toBe(true);
    await act(async () => {
      search.resolve([city]);
      weather.resolve(data);
    });
    expect(forecast).toHaveBeenCalledTimes(1);
  });
});
