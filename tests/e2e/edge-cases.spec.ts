import { expect, test, type Page } from '@playwright/test';
import fixture from '../fixtures/openMeteo.json' with { type: 'json' };

type Geocoding = Record<string, unknown>;
type Forecast = Record<string, unknown>;

async function intercept(
  page: Page,
  options: {
    geocoding?: Geocoding;
    forecast?: Forecast;
    failGeocodingOnce?: boolean;
    failForecastOnce?: boolean;
  },
) {
  let geocodingCalls = 0;
  let forecastCalls = 0;
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === 'geocoding-api.open-meteo.com' && url.pathname === '/v1/search') {
      geocodingCalls++;
      if (options.failGeocodingOnce && geocodingCalls === 1) {
        await route.abort('failed');
      } else {
        await route.fulfill({ json: options.geocoding ?? fixture.geocoding });
      }
    } else if (url.hostname === 'api.open-meteo.com' && url.pathname === '/v1/forecast') {
      forecastCalls++;
      if (options.failForecastOnce && forecastCalls === 1) {
        await route.fulfill({ status: 500, body: 'erro' });
      } else {
        await route.fulfill({ json: options.forecast ?? fixture.forecast });
      }
    } else if (url.hostname === 'open-meteo.com' || url.hostname.endsWith('.open-meteo.com')) {
      await route.abort();
    } else {
      await route.continue();
    }
  });
  return { counts: () => ({ geocodingCalls, forecastCalls }) };
}

test('entrada inválida e cidade inexistente não impedem nova busca', async ({ page }) => {
  const network = await intercept(page, { geocoding: {} });
  await page.goto('/');
  await page.getByRole('button', { name: 'Buscar' }).click();
  await expect(page.getByRole('alert')).toContainText(/digite o nome/i);
  await page.getByLabel('Cidade', { exact: true }).fill('a');
  await page.getByRole('button', { name: 'Buscar' }).click();
  await expect(page.getByRole('alert')).toContainText(/pelo menos 2/i);
  await page.getByLabel('Cidade', { exact: true }).fill('a'.repeat(101));
  await page.getByRole('button', { name: 'Buscar' }).click();
  await expect(page.getByRole('alert')).toContainText(/máximo 100/i);
  expect(network.counts().geocodingCalls).toBe(0);
  await page.getByLabel('Cidade', { exact: true }).fill('xyzqwk');
  await page.getByLabel('Cidade', { exact: true }).press('Enter');
  await expect(page.getByText(/nenhuma cidade encontrada/i)).toBeVisible();
  await expect(page.getByLabel('Cidade', { exact: true })).toBeEnabled();
});

test('falha de rede na busca permite repetir o termo e recuperar', async ({ page }) => {
  const network = await intercept(page, { failGeocodingOnce: true });
  await page.goto('/');
  await page.getByLabel('Cidade', { exact: true }).fill('Curitiba');
  await page.getByLabel('Cidade', { exact: true }).press('Enter');
  await expect(page.getByRole('alert')).toContainText('Sem conexão');
  await page.getByRole('button', { name: 'Tentar novamente' }).click();
  await expect(page.getByRole('region', { name: 'Clima atual' }).getByText('24°C')).toBeVisible();
  expect(network.counts()).toEqual({ geocodingCalls: 2, forecastCalls: 1 });
});

test('falha parcial permite repetir somente o clima', async ({ page }) => {
  const network = await intercept(page, { failForecastOnce: true });
  await page.goto('/');
  await page.getByLabel('Cidade', { exact: true }).fill('Curitiba');
  await page.getByLabel('Cidade', { exact: true }).press('Enter');
  await expect(page.getByText(/serviço.*indisponível/i)).toBeVisible();
  await page.getByRole('button', { name: /tentar novamente/i }).click();
  await expect(page.getByRole('region', { name: 'Clima atual' }).getByText('24°C')).toBeVisible();
  expect(network.counts()).toEqual({ geocodingCalls: 1, forecastCalls: 2 });
});

test('homônimos podem ser escolhidos pelo teclado', async ({ page }) => {
  const city = fixture.geocoding.results[0];
  const network = await intercept(page, {
    geocoding: { results: [city, { ...city, id: 2, admin1: null, country: 'Portugal' }] },
  });
  await page.goto('/');
  await page.getByLabel('Cidade', { exact: true }).fill('Curitiba');
  await page.getByLabel('Cidade', { exact: true }).press('Enter');
  const choice = page.getByRole('button', { name: 'Curitiba, Portugal' });
  await expect(choice).toBeVisible();
  expect(network.counts().forecastCalls).toBe(0);
  for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
  await expect(choice).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(
    page
      .getByRole('region', { name: 'Clima atual' })
      .getByRole('heading', { name: 'Curitiba, Portugal' }),
  ).toBeVisible();
  const toggle = page.getByRole('button', { name: /cidades encontradas/i });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(choice).toBeVisible();
  expect(network.counts()).toEqual({ geocodingCalls: 1, forecastCalls: 1 });
});

test('texto de marcação é exibido como texto, nunca interpretado', async ({ page }) => {
  const city = fixture.geocoding.results[0];
  await intercept(page, {
    geocoding: { results: [{ ...city, name: '<script>alert(1)</script>' }] },
  });
  await page.goto('/');
  await page.getByLabel('Cidade', { exact: true }).fill('<script>');
  await page.getByLabel('Cidade', { exact: true }).press('Enter');
  await expect(
    page.getByRole('region', { name: 'Clima atual' }).getByRole('heading'),
  ).toContainText('<script>alert(1)</script>');
  await expect(page.locator('main script')).toHaveCount(0);
});

test('resposta parcial não inventa zeros nem exibe valores técnicos', async ({ page }) => {
  await intercept(page, {
    forecast: {
      current: { weather_code: 999, precipitation: null },
      daily: { time: ['2025-11-17', '2025-11-18', '2025-11-19'] },
    },
  });
  await page.goto('/');
  await page.getByLabel('Cidade', { exact: true }).fill('Curitiba');
  await page.getByLabel('Cidade', { exact: true }).press('Enter');
  const current = page.getByRole('region', { name: 'Clima atual' });
  await expect(current.getByText('Condição indisponível')).toBeVisible();
  await expect(current.getByText('—').first()).toBeVisible();
  await expect(current).not.toContainText(/NaN|undefined|null/);
  await expect(
    page.getByRole('region', { name: 'Previsão de 5 dias' }).getByRole('listitem'),
  ).toHaveCount(3);
});

test.describe('calendário da cidade', () => {
  test.use({ timezoneId: 'Pacific/Honolulu' });
  for (const [name, date, label] of [
    ['Tóquio', '2025-11-18', 'Hoje, 18/11'],
    ['São Paulo', '2025-11-17', 'Hoje, 17/11'],
  ]) {
    test(`data de ${name} não muda no fuso Honolulu`, async ({ page }) => {
      await page.clock.setFixedTime(new Date('2025-11-18T01:00:00Z'));
      await intercept(page, {
        geocoding: { results: [{ ...fixture.geocoding.results[0], name }] },
        forecast: { ...fixture.forecast, daily: { ...fixture.forecast.daily, time: [date] } },
      });
      await page.goto('/');
      await page.getByLabel('Cidade', { exact: true }).fill(name);
      await page.getByLabel('Cidade', { exact: true }).press('Enter');
      await expect(page.getByRole('heading', { name: label })).toBeVisible();
    });
  }
});

for (const width of [320, 375]) {
  test(`nome longo e alvos de toque em ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    const name = 'Cidade muito longa '.repeat(12);
    await intercept(page, { geocoding: { results: [{ ...fixture.geocoding.results[0], name }] } });
    await page.goto('/');
    await page.getByLabel('Cidade', { exact: true }).fill('cidade');
    await page.getByLabel('Cidade', { exact: true }).press('Enter');
    await expect(page.getByRole('region', { name: 'Clima atual' })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    for (const expanded of [false, true]) {
      if (expanded) await page.getByRole('button', { name: /cidades encontradas/i }).click();
      const targets = await page.locator('button:visible, input:visible').evaluateAll((elements) =>
        elements.map((element) => {
          const { width, height } = element.getBoundingClientRect();
          return { width, height };
        }),
      );
      expect(targets.length).toBeGreaterThan(0);
      for (const target of targets) {
        expect(target.width).toBeGreaterThanOrEqual(44);
        expect(target.height).toBeGreaterThanOrEqual(44);
      }
    }
  });
}
