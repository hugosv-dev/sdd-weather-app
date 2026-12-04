import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import CityResults from '../../src/components/CityResults';
import { getWeather, mapForecastResponse } from '../../src/services/forecast';
import { searchCities } from '../../src/services/geocoding';
import { ServiceError } from '../../src/services/http';
import type { City, ServiceErrorKind, WeatherData } from '../../src/types/weather';
import fixture from '../fixtures/openMeteo.json';

vi.mock('../../src/services/geocoding', () => ({ searchCities: vi.fn() }));
vi.mock('../../src/services/forecast', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/services/forecast')>();
  return { ...original, getWeather: vi.fn() };
});

const city: City = fixture.geocoding.results[0];
const data = mapForecastResponse(fixture.forecast);
const find = vi.mocked(searchCities);
const forecast = vi.mocked(getWeather);

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

beforeEach(() => {
  find.mockReset();
  forecast.mockReset();
  find.mockResolvedValue([city]);
  forecast.mockResolvedValue(data);
});

describe('interface integrada', () => {
  it('valida limites e envia uma vez o termo aparado por Enter e botão', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByRole('textbox', { name: 'Cidade' });
    const submit = screen.getByRole('button', { name: 'Buscar' });
    await user.click(submit);
    expect(screen.getByRole('alert')).toHaveTextContent('Digite o nome de uma cidade.');
    await user.type(input, ' ');
    await user.click(submit);
    expect(find).not.toHaveBeenCalled();
    await user.clear(input);
    await user.type(input, 'a');
    await user.click(submit);
    expect(screen.getByRole('alert')).toHaveTextContent('pelo menos 2');
    await user.clear(input);
    await user.type(input, 'a'.repeat(101));
    await user.click(submit);
    expect(screen.getByRole('alert')).toHaveTextContent('máximo 100');
    expect(find).not.toHaveBeenCalled();
    await user.clear(input);
    await user.type(input, '  ab  {Enter}');
    await waitFor(() => expect(find).toHaveBeenCalledTimes(1));
    expect(find.mock.calls[0][0]).toBe('ab');
    await user.clear(input);
    await user.type(input, 'a'.repeat(100));
    await user.click(submit);
    await waitFor(() => expect(find).toHaveBeenCalledTimes(2));
    expect(find.mock.calls[1][0]).toBe('a'.repeat(100));
  });

  it('mostra carregamento, vazio e permite buscar novamente', async () => {
    const pending = deferred<City[]>();
    find.mockReturnValueOnce(pending.promise).mockResolvedValueOnce([]);
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('status')).toHaveTextContent('Busque uma cidade');
    await user.type(screen.getByRole('textbox', { name: 'Cidade' }), 'Curitiba{Enter}');
    expect(screen.getByRole('status')).toHaveTextContent('Buscando cidades');
    pending.resolve([]);
    expect(await screen.findByText('Nenhuma cidade encontrada.')).toHaveAttribute('role', 'status');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));
    await waitFor(() => expect(find).toHaveBeenCalledTimes(2));
    expect(screen.getByRole('textbox', { name: 'Cidade' })).toBeEnabled();
  });

  it.each([
    ['network', 'Sem conexão'],
    ['timeout', 'demorou demais'],
    ['rate-limit', 'Muitas consultas'],
    ['server', 'indisponível'],
  ] satisfies [
    ServiceErrorKind,
    string,
  ][])('exibe erro %s e permite retry sem redigitar', async (kind, message) => {
    find.mockRejectedValueOnce(new ServiceError(kind)).mockResolvedValue([city]);
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole('textbox', { name: 'Cidade' }), 'Curitiba{Enter}');
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findByRole('region', { name: 'Clima atual' })).toHaveTextContent('24°C');
    expect(find.mock.calls.map(([query]) => query)).toEqual(['Curitiba', 'Curitiba']);
  });

  it('seleciona homônimos, preserva a cidade em erro e repete apenas o clima', async () => {
    const other = {
      ...city,
      id: 2,
      name: '<script>cidade</script>',
      admin1: null,
      country: 'Portugal',
    };
    find.mockResolvedValue([city, other]);
    forecast.mockRejectedValueOnce(new ServiceError('server')).mockResolvedValue(data);
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole('textbox', { name: 'Cidade' }), 'cidade{Enter}');
    const choice = await screen.findByRole('button', { name: '<script>cidade</script>, Portugal' });
    expect(forecast).not.toHaveBeenCalled();
    await user.click(choice);
    expect(await screen.findByRole('alert')).toHaveTextContent('indisponível');
    expect(screen.getByRole('region', { name: 'Consulta do clima' })).toHaveTextContent(
      '<script>cidade</script>, Portugal',
    );
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(
      await screen.findByRole('heading', { name: '<script>cidade</script>, Portugal' }),
    ).toBeVisible();
    expect(forecast.mock.calls.map(([selected]) => selected)).toEqual([other, other]);
    expect(find).toHaveBeenCalledTimes(1);
  });

  it('recolhe resultados após seleção e permite reabri-los sem nova busca', async () => {
    const other = { ...city, id: 2, name: 'Outra cidade' };
    find.mockResolvedValueOnce([city, other]).mockResolvedValueOnce([city, other]);
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByRole('textbox', { name: 'Cidade' });
    await user.type(input, 'Curitiba{Enter}');
    const toggle = await screen.findByRole('button', { name: /cidades encontradas/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByRole('button', { name: 'Curitiba, Paraná, Brasil' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Outra cidade, Paraná, Brasil' })).toBeNull();
    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'Outra cidade, Paraná, Brasil' })).toBeVisible();
    expect(find).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Outra cidade, Paraná, Brasil' }));
    await screen.findByRole('heading', { name: 'Outra cidade, Paraná, Brasil' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(find).toHaveBeenCalledTimes(1);
    expect(forecast).toHaveBeenCalledTimes(2);
    await user.clear(input);
    await user.type(input, 'outra{Enter}');
    expect(
      await screen.findByRole('button', { name: 'Outra cidade, Paraná, Brasil' }),
    ).toBeVisible();
  });

  it('inicia recolhida a lista de cidade selecionada automaticamente', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole('textbox', { name: 'Cidade' }), 'Curitiba{Enter}');
    const toggle = await screen.findByRole('button', { name: /cidades encontradas/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'Curitiba, Paraná, Brasil' })).toBeVisible();
    expect(find).toHaveBeenCalledTimes(1);
    expect(forecast).toHaveBeenCalledTimes(1);
  });

  it('abre novos resultados mesmo quando a lista anterior não foi desmontada', async () => {
    const user = userEvent.setup();
    const other = { ...city, id: 2, name: 'Outra cidade' };
    const { rerender } = render(<CityResults cities={[city, other]} onSelect={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: 'Curitiba, Paraná, Brasil' }));
    expect(screen.getByRole('button', { name: /cidades encontradas/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    rerender(<CityResults cities={[city, other]} onSelect={vi.fn()} />);
    expect(screen.getByRole('button', { name: /cidades encontradas/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('aplica unidade antes e durante o carregamento sem novas consultas', async () => {
    const pending = deferred<WeatherData>();
    forecast.mockReturnValueOnce(pending.promise).mockResolvedValue(data);
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    const fahrenheit = screen.getByRole('button', { name: 'Fahrenheit' });
    await user.click(fahrenheit);
    await user.type(screen.getByRole('textbox', { name: 'Cidade' }), 'Curitiba{Enter}');
    expect(await screen.findByText('Carregando clima…')).toBeVisible();
    expect(fahrenheit).toHaveAttribute('aria-pressed', 'true');
    pending.resolve(data);
    const current = await screen.findByRole('region', { name: 'Clima atual' });
    const daily = screen.getByRole('region', { name: 'Previsão de 5 dias' });
    expect(within(current).getByText('74°F')).toBeVisible();
    expect(within(daily).getAllByText('58°F')).toHaveLength(5);
    expect(within(daily).getAllByText('80°F')).toHaveLength(5);
    expect(within(current).getByText('2,4 mm')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Celsius' }));
    expect(within(current).getByText('24°C')).toBeVisible();
    expect(find).toHaveBeenCalledTimes(1);
    expect(forecast).toHaveBeenCalledTimes(1);
    const link = screen.getByRole('link', { name: /dados: open-meteo/i });
    expect(link).toHaveAttribute('href', 'https://open-meteo.com/');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: 'Celsius' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('mantém Fahrenheit entre cidades e representa campos ausentes sem inventar valores', async () => {
    const other = { ...city, id: 2, name: 'Outra cidade' };
    const partial = mapForecastResponse({
      current: { temperature_2m: 0 },
      daily: { time: ['2025-11-17'], temperature_2m_min: [0], temperature_2m_max: [-10] },
    });
    find.mockResolvedValueOnce([city]).mockResolvedValueOnce([other]);
    forecast.mockResolvedValueOnce(data).mockResolvedValueOnce(partial);
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByRole('textbox', { name: 'Cidade' });
    await user.type(input, 'Curitiba{Enter}');
    await screen.findByText('24°C');
    await user.click(screen.getByRole('button', { name: 'Fahrenheit' }));
    await user.clear(input);
    await user.type(input, 'Outra cidade{Enter}');
    expect(
      await screen.findByRole('heading', { name: 'Outra cidade, Paraná, Brasil' }),
    ).toBeVisible();
    const current = screen.getByRole('region', { name: 'Clima atual' });
    const daily = screen.getByRole('region', { name: 'Previsão de 5 dias' });
    expect(within(current).getByText('32°F')).toBeVisible();
    expect(within(daily).getByText('32°F')).toBeVisible();
    expect(within(daily).getByText('14°F')).toBeVisible();
    expect(within(current).getAllByText('—').length).toBeGreaterThan(0);
    expect(current).not.toHaveTextContent(/NaN|undefined|null/);
    expect(find).toHaveBeenCalledTimes(2);
    expect(forecast).toHaveBeenCalledTimes(2);
  });
});
