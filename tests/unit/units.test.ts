import { describe, expect, it } from 'vitest';
import { celsiusToFahrenheit, formatTemperature } from '../../src/lib/units';

describe('temperaturas', () => {
  it.each([
    [0, 32],
    [-10, 14],
    [100, 212],
    [-40, -40],
  ])('converte %s °C para %s °F', (celsius, fahrenheit) => {
    expect(celsiusToFahrenheit(celsius)).toBe(fahrenheit);
  });

  it.each([
    [23.6, 'celsius', '24°C'],
    [23.6, 'fahrenheit', '74°F'],
    [14.2, 'fahrenheit', '58°F'],
    [26.8, 'fahrenheit', '80°F'],
    [-0.4, 'celsius', '0°C'],
    [-10, 'celsius', '-10°C'],
    [null, 'fahrenheit', '—'],
  ] as const)('formata %s em %s como %s', (value, unit, expected) => {
    expect(formatTemperature(value, unit)).toBe(expected);
  });

  it('converte o valor original antes de arredondar', () => {
    expect(formatTemperature(0.4, 'fahrenheit')).toBe('33°F');
  });
});
