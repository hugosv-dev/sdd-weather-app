import { describe, expect, it } from 'vitest';
import {
  formatCityLabel,
  formatDayLabel,
  formatPercent,
  formatPrecipitation,
  formatPressure,
  formatWindSpeed,
} from '../../src/lib/format';

describe('formatos pt-BR', () => {
  it('omite região ausente sem deixar separadores vazios', () => {
    expect(
      formatCityLabel({
        id: 1,
        name: 'Cidade',
        admin1: null,
        country: 'Brasil',
        latitude: 0,
        longitude: 0,
      }),
    ).toBe('Cidade, Brasil');
  });

  it.each([
    [formatPercent, 61.6, '62%'],
    [formatWindSpeed, 13.6, '14 km/h'],
    [formatPressure, 1012.6, '1013 hPa'],
    [formatPrecipitation, 2.4, '2,4 mm'],
    [formatPrecipitation, 0, '0,0 mm'],
    [formatPrecipitation, null, '—'],
  ] as const)('formata grandezas e ausências', (format, value, expected) => {
    expect(format(value)).toBe(expected);
  });

  it('usa datas de calendário do provedor sem deslocamento de fuso', () => {
    expect(formatDayLabel('2025-11-17', 0)).toBe('Hoje, 17/11');
    expect(formatDayLabel('2025-11-18', 1)).toBe('ter, 18/11');
    expect(formatDayLabel('2025-11-19', 2)).toBe('qua, 19/11');
  });
});
