export type Unit = 'celsius' | 'fahrenheit';

export interface City {
  id: number;
  name: string;
  admin1: string | null;
  country: string | null;
  latitude: number;
  longitude: number;
}

export interface CurrentWeather {
  temperatureC: number | null;
  weatherCode: number | null;
  humidityPercent: number | null;
  windSpeedKmh: number | null;
  pressureHpa: number | null;
  precipitationMm: number | null;
}

export interface ForecastDay {
  date: string;
  minTemperatureC: number | null;
  maxTemperatureC: number | null;
  weatherCode: number | null;
  precipitationSumMm: number | null;
  windSpeedMaxKmh: number | null;
}

export interface WeatherData {
  current: CurrentWeather | null;
  daily: ForecastDay[];
}

export type ServiceErrorKind = 'network' | 'timeout' | 'rate-limit' | 'server';

export type QueryValidation =
  | { ok: true; query: string }
  | { ok: false; reason: 'empty' | 'too-short' | 'too-long' };

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading'; query: string }
  | { status: 'empty'; query: string }
  | { status: 'success'; query: string; results: City[] }
  | { status: 'error'; query: string; error: ServiceErrorKind };

export type WeatherState =
  | { status: 'idle' }
  | { status: 'loading'; city: City }
  | { status: 'success'; city: City; data: WeatherData }
  | { status: 'error'; city: City; error: ServiceErrorKind };

export interface UseWeatherResult {
  search: SearchState;
  weather: WeatherState;
  searchCities: (query: string) => void;
  selectCity: (city: City) => void;
  retrySearch: () => void;
  retryWeather: () => void;
}
