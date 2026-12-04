import { describe, expect, it } from 'vitest';
import { describeWeatherCode } from '../../src/lib/weatherCodes';

describe('condições WMO', () => {
  const groups: Array<[number[], string]> = [
    [[0], 'Céu limpo'],
    [[1], 'Predominantemente limpo'],
    [[2], 'Parcialmente nublado'],
    [[3], 'Nublado'],
    [[45, 48], 'Neblina'],
    [[51, 53, 55], 'Garoa'],
    [[56, 57], 'Garoa congelante'],
    [[61, 63, 65], 'Chuva'],
    [[66, 67], 'Chuva congelante'],
    [[71, 73, 75, 77], 'Neve'],
    [[80, 81, 82], 'Pancadas de chuva'],
    [[85, 86], 'Pancadas de neve'],
    [[95], 'Trovoada'],
    [[96, 99], 'Trovoada com granizo'],
  ];
  it.each(groups.flatMap(([codes, label]) => codes.map((code) => [code, label] as const)))(
    'código %s é %s',
    (code, label) => expect(describeWeatherCode(code)).toBe(label),
  );
  it.each([null, -1, 999])('código ausente ou desconhecido %s', (code) => {
    expect(describeWeatherCode(code)).toBe('Condição indisponível');
  });
});
