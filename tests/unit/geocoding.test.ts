import { describe, expect, it, vi } from 'vitest';
import { searchCities } from '../../src/services/geocoding';
import fixture from '../fixtures/openMeteo.json';

function respond(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status });
}

describe('geocodificação', () => {
  it.each(['São Paulo', 'a&b=c', "Côte d'Ivoire"])(
    'codifica o nome %s e envia parâmetros aprovados',
    async (query) => {
      const fetchMock = vi.fn().mockResolvedValue(respond(fixture.geocoding));
      vi.stubGlobal('fetch', fetchMock);
      await searchCities(query);
      const url = new URL(String(fetchMock.mock.calls[0][0]));
      expect(url.origin).toBe('https://geocoding-api.open-meteo.com');
      expect(url.pathname).toBe('/v1/search');
      expect(Object.fromEntries(url.searchParams)).toMatchObject({
        name: query,
        count: '5',
        language: 'pt',
        format: 'json',
      });
    },
  );

  it('mapeia cidade e opcionais ausentes, descartando item inválido', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        respond({
          results: [
            { id: 1, name: 'Cidade', latitude: 1, longitude: 2 },
            { id: 2, name: 'Inválida' },
          ],
        }),
      ),
    );
    await expect(searchCities('Cidade')).resolves.toEqual([
      { id: 1, name: 'Cidade', latitude: 1, longitude: 2, admin1: null, country: null },
    ]);
  });

  it('trata results omitido como vazio', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respond({ generationtime_ms: 0.1 })));
    await expect(searchCities('inexistente')).resolves.toEqual([]);
  });

  it('não confunde resultados inutilizáveis com uma busca sem resultados', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respond({ results: [{ name: 'Cidade' }] })));
    await expect(searchCities('Cidade')).rejects.toMatchObject({ kind: 'server' });
  });

  it.each([null, 'inválido', { results: 'inválido' }])(
    'rejeita resposta estruturalmente inválida',
    async (body) => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respond(body)));
      await expect(searchCities('Cidade')).rejects.toMatchObject({ kind: 'server' });
    },
  );

  it('não transforma erro HTTP em resultado vazio', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respond({}, 429)));
    await expect(searchCities('Cidade')).rejects.toMatchObject({ kind: 'rate-limit' });
  });
});
