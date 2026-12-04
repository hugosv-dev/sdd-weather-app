import type { Unit } from '../types/weather';

export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function formatTemperature(celsius: number | null, unit: Unit): string {
  if (celsius === null) return '—';
  const value = unit === 'fahrenheit' ? celsiusToFahrenheit(celsius) : celsius;
  const rounded = Math.round(value);
  return `${Object.is(rounded, -0) ? 0 : rounded}°${unit === 'fahrenheit' ? 'F' : 'C'}`;
}
