import { formatCityLabel } from '../lib/format';
import type { Unit, WeatherState } from '../types/weather';
import CurrentWeatherCard from './CurrentWeatherCard';
import ForecastList from './ForecastList';
import StatusMessage from './StatusMessage';

interface WeatherPanelProps {
  weather: WeatherState;
  unit: Unit;
  onRetry: () => void;
}

export default function WeatherPanel({ weather, unit, onRetry }: WeatherPanelProps) {
  if (weather.status === 'idle') return null;
  if (weather.status === 'success') {
    return (
      <>
        <CurrentWeatherCard city={weather.city} current={weather.data.current} unit={unit} />
        <ForecastList days={weather.data.daily} unit={unit} />
      </>
    );
  }
  return (
    <section aria-label="Consulta do clima">
      <h2 className="mb-3 break-words text-xl font-semibold">{formatCityLabel(weather.city)}</h2>
      <StatusMessage
        kind={weather.status === 'error' ? 'error' : 'status'}
        message={
          weather.status === 'error'
            ? 'Serviço de clima indisponível no momento. Tente novamente.'
            : 'Carregando clima…'
        }
        onRetry={weather.status === 'error' ? onRetry : undefined}
      />
    </section>
  );
}
