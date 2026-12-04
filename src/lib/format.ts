import type { City } from '../types/weather';

const integer = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 0,
  useGrouping: false,
});
const decimal = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  useGrouping: false,
});
const shortDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'UTC',
});
const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', timeZone: 'UTC' });

export function formatCityLabel(city: City): string {
  return [city.name, city.admin1, city.country].filter((part) => part?.trim()).join(', ');
}

export function formatDayLabel(date: string, index: number): string {
  const [year, month, day] = date.split('-').map(Number);
  const calendarDate = new Date(Date.UTC(year, month - 1, day));
  const label = index === 0 ? 'Hoje' : weekday.format(calendarDate).replace(/\.$/, '');
  return `${label}, ${shortDate.format(calendarDate)}`;
}

function formatInteger(value: number | null, suffix: string): string {
  if (value === null) return '—';
  const rounded = Math.round(value);
  return `${integer.format(Object.is(rounded, -0) ? 0 : rounded)}${suffix}`;
}

export function formatPercent(value: number | null): string {
  return formatInteger(value, '%');
}

export function formatWindSpeed(kmh: number | null): string {
  return formatInteger(kmh, ' km/h');
}

export function formatPressure(hpa: number | null): string {
  return formatInteger(hpa, ' hPa');
}

export function formatPrecipitation(mm: number | null): string {
  if (mm === null) return '—';
  const rounded = Math.round(mm * 10) / 10;
  return `${decimal.format(Object.is(rounded, -0) ? 0 : rounded)} mm`;
}
