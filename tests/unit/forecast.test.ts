import { describe, expect, it, vi } from 'vitest';
import { getWeather } from '../../src/services/forecast';
import fixture from '../fixtures/openMeteo.json';

const city = {
  id: 3464975,
  name: 'Curitiba',
  admin1: 'Paraná',
  country: 'Brasil',
  latitude: -25.4278,
  longitude: -49.2731,
};

function mockResponse(body: unknown, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('previsão', () => {
  it('solicita coordenadas, campos e fuso da cidade', async () => {
    const fetchMock = mockResponse(fixture.forecast);
    await getWeather(city);
    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.origin).toBe('https://api.open-meteo.com');
    expect(url.pathname).toBe('/v1/forecast');
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      latitude: '-25.4278',
      longitude: '-49.2731',
      timezone: 'auto',
      forecast_days: '5',
    });
    expect(url.searchParams.get('current')?.split(',')).toEqual(
      expect.arrayContaining(['temperature_2m', 'relative_humidity_2m', 'weather_code', 'wind_speed_10m', 'pressure_msl', 'precipitation']),
    );
    expect(url.searchParams.get('daily')?.split(',')).toEqual(
      expect.arrayContaining(['temperature_2m_min', 'temperature_2m_max', 'weather_code', 'precipitation_sum', 'wind_speed_10m_max']),
    );
  });

  it('preserva os valores originais e todos os cinco dias', async () => {
    mockResponse(fixture.forecast);
    const data = await getWeather(city);
    expect(data.current).toEqual({
      temperatureC: 23.6,
      weatherCode: 61,
      humidityPercent: 62,
      windSpeedKmh: 14,
      pressureHpa: 1013,
      precipitationMm: 2.4,
    });
    expect(data.daily).toHaveLength(5);
    expect(data.daily[0]).toEqual({
      date: '2025-11-17',
      minTemperatureC: 14.2,
      maxTemperatureC: 26.8,
      weatherCode: 61,
      precipitationSumMm: 2.4,
      windSpeedMaxKmh: 14,
    });
  });

  it('ordena dias sem desassociar valores e preserva precipitação nula', async () => {
    mockResponse({
      daily: {
        time: ['2025-11-19', '2025-11-17', '2025-11-18'],
        temperature_2m_min: [19, 17, 18],
        precipitation_sum: [null, 0, 2],
      },
    });
    const data = await getWeather(city);
    expect(data.current).toBeNull();
    expect(data.daily.map((day) => [day.date, day.minTemperatureC, day.precipitationSumMm])).toEqual([
      ['2025-11-17', 17, 0],
      ['2025-11-18', 18, 2],
      ['2025-11-19', 19, null],
    ]);
    expect(data.daily[0].windSpeedMaxKmh).toBeNull();
  });

  it.each([null, {}, { daily: {} }])('rejeita estrutura inutilizável', async (body) => {
    mockResponse(body);
    await expect(getWeather(city)).rejects.toMatchObject({ kind: 'server' });
  });

  it('propaga erro HTTP do provedor', async () => {
    mockResponse({}, 500);
    await expect(getWeather(city)).rejects.toMatchObject({ kind: 'server' });
  });
});
