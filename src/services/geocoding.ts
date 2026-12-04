import type { City } from '../types/weather';
import { fetchJson, ServiceError } from './http';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function mapGeocodingResponse(json: unknown): City[] {
  if (!isRecord(json)) throw new ServiceError('server');
  if (!('results' in json)) return [];
  if (!Array.isArray(json.results)) throw new ServiceError('server');

  const cities: City[] = [];
  for (const item of json.results) {
    if (
      !isRecord(item) ||
      typeof item.id !== 'number' ||
      !Number.isSafeInteger(item.id) ||
      typeof item.name !== 'string' ||
      !item.name.trim() ||
      typeof item.latitude !== 'number' ||
      !Number.isFinite(item.latitude) ||
      Math.abs(item.latitude) > 90 ||
      typeof item.longitude !== 'number' ||
      !Number.isFinite(item.longitude) ||
      Math.abs(item.longitude) > 180
    )
      continue;

    cities.push({
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      admin1: typeof item.admin1 === 'string' ? item.admin1 : null,
      country: typeof item.country === 'string' ? item.country : null,
    });
    if (cities.length === 5) break;
  }
  if (json.results.length > 0 && cities.length === 0) throw new ServiceError('server');
  return cities;
}

export async function searchCities(query: string, signal?: AbortSignal): Promise<City[]> {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.search = new URLSearchParams({
    name: query,
    count: '5',
    language: 'pt',
    format: 'json',
  }).toString();
  return mapGeocodingResponse(await fetchJson(url.toString(), { signal }));
}
