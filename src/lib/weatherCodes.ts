const conditions: ReadonlyArray<{ codes: readonly number[]; label: string; symbol: string }> = [
  { codes: [0], label: 'Céu limpo', symbol: '☀️' },
  { codes: [1], label: 'Predominantemente limpo', symbol: '🌤️' },
  { codes: [2], label: 'Parcialmente nublado', symbol: '⛅' },
  { codes: [3], label: 'Nublado', symbol: '☁️' },
  { codes: [45, 48], label: 'Neblina', symbol: '🌫️' },
  { codes: [51, 53, 55], label: 'Garoa', symbol: '🌦️' },
  { codes: [56, 57], label: 'Garoa congelante', symbol: '🌧️' },
  { codes: [61, 63, 65], label: 'Chuva', symbol: '🌧️' },
  { codes: [66, 67], label: 'Chuva congelante', symbol: '🌧️' },
  { codes: [71, 73, 75, 77], label: 'Neve', symbol: '🌨️' },
  { codes: [80, 81, 82], label: 'Pancadas de chuva', symbol: '🌦️' },
  { codes: [85, 86], label: 'Pancadas de neve', symbol: '❄️' },
  { codes: [95], label: 'Trovoada', symbol: '⛈️' },
  { codes: [96, 99], label: 'Trovoada com granizo', symbol: '⛈️' },
];

export function describeWeatherCode(code: number | null): string {
  return (
    conditions.find((condition) => code !== null && condition.codes.includes(code))?.label ??
    'Condição indisponível'
  );
}

export function weatherSymbol(code: number | null): string {
  return (
    conditions.find((condition) => code !== null && condition.codes.includes(code))?.symbol ?? '🌡️'
  );
}
