import type { City, CurrentWeather, ForecastDay, WeatherData } from '../types/weather';
import { fetchJson, ServiceError } from './http';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function numberOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function at(record: Record<string, unknown>, key: string, index: number): number | null {
  const array = record[key];
  return Array.isArray(array) ? numberOrNull(array[index]) : null;
}

export function mapForecastResponse(json: unknown): WeatherData {
  if (!isRecord(json)) throw new ServiceError('server');
  let current: CurrentWeather | null = null;
  if (isRecord(json.current)) {
    current = {
      temperatureC: numberOrNull(json.current.temperature_2m),
      weatherCode: numberOrNull(json.current.weather_code),
      humidityPercent: numberOrNull(json.current.relative_humidity_2m),
      windSpeedKmh: numberOrNull(json.current.wind_speed_10m),
      pressureHpa: numberOrNull(json.current.pressure_msl),
      precipitationMm: numberOrNull(json.current.precipitation),
    };
  }

  const daily: ForecastDay[] = [];
  if (isRecord(json.daily) && Array.isArray(json.daily.time)) {
    const source = json.daily;
    const dates = new Set<string>();
    for (const [index, date] of json.daily.time.entries()) {
      if (!validDate(date) || dates.has(date)) continue;
      dates.add(date);
      daily.push({
        date,
        minTemperatureC: at(source, 'temperature_2m_min', index),
        maxTemperatureC: at(source, 'temperature_2m_max', index),
        weatherCode: at(source, 'weather_code', index),
        precipitationSumMm: at(source, 'precipitation_sum', index),
        windSpeedMaxKmh: at(source, 'wind_speed_10m_max', index),
      });
    }
  }
  if (!current && daily.length === 0) throw new ServiceError('server');
  daily.sort((a, b) => a.date.localeCompare(b.date));
  return { current, daily: daily.slice(0, 5) };
}

export async function getWeather(city: City, signal?: AbortSignal): Promise<WeatherData> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current:
      'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,pressure_msl,precipitation',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max',
    timezone: 'auto',
    forecast_days: '5',
  }).toString();
  return mapForecastResponse(await fetchJson(url.toString(), { signal }));
}
