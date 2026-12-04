import { expect, test } from '@playwright/test';
import fixture from '../fixtures/openMeteo.json' with { type: 'json' };

test.beforeEach(async ({ page }) => {
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === 'geocoding-api.open-meteo.com' && url.pathname === '/v1/search') {
      await route.fulfill({ json: fixture.geocoding });
    } else if (url.hostname === 'api.open-meteo.com' && url.pathname === '/v1/forecast') {
      await route.fulfill({ json: fixture.forecast });
    } else if (url.hostname === 'open-meteo.com' || url.hostname.endsWith('.open-meteo.com')) {
      await route.abort();
    } else {
      await route.continue();
    }
  });
});

test('busca, clima, previsão e conversão sem novas consultas', async ({ page }) => {
  let requests = 0;
  page.on('request', (request) => {
    if (new URL(request.url()).hostname.endsWith('.open-meteo.com')) requests++;
  });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Celsius' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Cidade', { exact: true }).fill('  Curitiba  ');
  await page.getByLabel('Cidade', { exact: true }).press('Enter');
  const current = page.getByRole('region', { name: 'Clima atual' });
  await expect(current.getByRole('heading', { name: 'Curitiba, Paraná, Brasil' })).toBeVisible();
  await expect(current.getByText('24°C')).toBeVisible();
  await expect(current.getByText('Chuva')).toBeVisible();
  await expect(current.getByText('62%')).toBeVisible();
  await expect(current.getByText('14 km/h')).toBeVisible();
  await expect(current.getByText('1013 hPa')).toBeVisible();
  await expect(current.getByText('2,4 mm')).toBeVisible();
  const forecast = page.getByRole('region', { name: 'Previsão de 5 dias' });
  await expect(forecast.getByRole('listitem')).toHaveCount(5);
  await expect(forecast.getByRole('heading', { name: 'Hoje, 17/11' })).toBeVisible();
  await page.getByRole('button', { name: 'Fahrenheit' }).click();
  await expect(current.getByText('74°F')).toBeVisible();
  await expect(forecast.getByText('58°F')).toHaveCount(5);
  await expect(forecast.getByText('80°F')).toHaveCount(5);
  expect(requests).toBe(2);
  await expect(page.getByRole('link', { name: /dados: open-meteo/i })).toHaveAttribute('href', 'https://open-meteo.com/');
});

test('preferência de unidade permanece disponível antes da busca', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Fahrenheit' }).click();
  await page.getByLabel('Cidade', { exact: true }).fill('Curitiba');
  await page.getByRole('button', { name: 'Buscar' }).click();
  await expect(page.getByRole('region', { name: 'Clima atual' }).getByText('74°F')).toBeVisible();
});
