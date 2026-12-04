import type { City, CurrentWeather, WeatherData } from '../types/weather';

export const demoCity: City = {
  id: 3464975,
  name: 'Curitiba',
  admin1: 'Paraná',
  country: 'Brasil',
  latitude: -25.42778,
  longitude: -49.27306,
};

export const demoCities: City[] = [
  demoCity,
  ...['Paraná', 'Rio Grande do Sul', 'Santa Catarina', 'São Paulo', null].map((admin1, index) => ({
    id: 100 + index,
    name: 'Santa Cruz',
    admin1,
    country: 'Brasil',
    latitude: -25 - index,
    longitude: -49 - index,
  })),
  {
    id: 200,
    name: 'Cidade de nome muito longo para conferir a quebra de linha e a leitura confortável em telas pequenas do laboratório',
    admin1: null,
    country: 'Brasil',
    latitude: 0,
    longitude: 0,
  },
];

const demoCurrent: CurrentWeather = {
  temperatureC: 23.6,
  weatherCode: 61,
  humidityPercent: 62,
  windSpeedKmh: 14,
  pressureHpa: 1013,
  precipitationMm: 2.4,
};

export const demoWeather: WeatherData = {
  current: demoCurrent,
  daily: [
    {
      date: '2025-11-18',
      minTemperatureC: 14.2,
      maxTemperatureC: 26.8,
      weatherCode: 61,
      precipitationSumMm: 2.4,
      windSpeedMaxKmh: 18,
    },
    {
      date: '2025-11-19',
      minTemperatureC: 15,
      maxTemperatureC: 25,
      weatherCode: 2,
      precipitationSumMm: 0,
      windSpeedMaxKmh: 12,
    },
    {
      date: '2025-11-20',
      minTemperatureC: 16,
      maxTemperatureC: 28,
      weatherCode: 0,
      precipitationSumMm: 0,
      windSpeedMaxKmh: 10,
    },
    {
      date: '2025-11-21',
      minTemperatureC: 13,
      maxTemperatureC: 22,
      weatherCode: 80,
      precipitationSumMm: 8.6,
      windSpeedMaxKmh: 26,
    },
    {
      date: '2025-11-22',
      minTemperatureC: 12,
      maxTemperatureC: 24,
      weatherCode: 3,
      precipitationSumMm: 0.5,
      windSpeedMaxKmh: 16,
    },
  ],
};

export const partialWeather: WeatherData = {
  current: { ...demoCurrent, windSpeedKmh: null, pressureHpa: null, weatherCode: 999 },
  daily: demoWeather.daily.slice(0, 3).map((day) => ({
    ...day,
    precipitationSumMm: null,
    windSpeedMaxKmh: null,
  })),
};

export const demoScenarios = [
  { value: 'complete', label: 'Dados completos' },
  { value: 'partial', label: 'Resposta parcial (3 dias)' },
  { value: 'no-current', label: 'Sem clima atual' },
  { value: 'empty', label: 'Busca sem resultados' },
  { value: 'search-error', label: 'Erro na busca' },
  { value: 'weather-error', label: 'Erro no clima' },
  { value: 'search-loading', label: 'Busca em carregamento' },
  { value: 'weather-loading', label: 'Clima em carregamento' },
] as const;

export type DemoScenario = (typeof demoScenarios)[number]['value'];

export function findDemoCities(query: string): City[] {
  const normalize = (text: string) =>
    text
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase('pt-BR');
  return demoCities.filter((city) => normalize(city.name).includes(normalize(query))).slice(0, 5);
}
