# Plano Técnico — Weather App

> **Status:** aprovado para implementação do laboratório · **Fase:** Plan · **Fonte da verdade:**
> [`weather-app-spec.md`](../specs/weather-app-spec.md)
>
> Define **como** atender a spec: decisões e contratos (tipos e assinaturas),
> sem o código final. IDs entre parênteses (`FR`, `AC`, `NFR`, `EC`, `A`, `R`,
> `D`) apontam para a spec.
> Premissa: v1 educacional/não comercial, sem autenticação/persistência,
> conforme as decisões aprovadas da spec. Aprovação do plano não substitui
> execução dos testes nem aceite final do produto.

---

## 1. Architecture

Aplicação de página única, **estática e sem backend** (D-04, A-01). O navegador
chama diretamente as duas APIs públicas da Open-Meteo (D-01), que liberam CORS
(`Access-Control-Allow-Origin: *`).

Camadas, com dependência em um só sentido (de cima para baixo):

| Camada     | Pasta             | Responsabilidade                                                                | Depende de          |
| ---------- | ----------------- | ------------------------------------------------------------------------------- | ------------------- |
| components | `src/components/` | Apresentação, acessibilidade e eventos do usuário. Não faz requisições.         | `lib`, `types`      |
| hooks      | `src/hooks/`      | Estado da busca e do clima, orquestração, cancelamento e nova tentativa.        | `services`, `types` |
| services   | `src/services/`   | HTTP, tempo-limite, classificação de erros e mapeamento JSON → tipos.           | `types`             |
| lib        | `src/lib/`        | Funções puras: validação, conversão, formatação, condições e mensagens.         | `types`             |
| types      | `src/types/`      | Contratos compartilhados.                                                       | —                   |

Princípios:

- **Temperaturas trafegam sempre em °C**; a conversão acontece só na exibição
  (FR-05; seção 2.1 da spec).
- **Toda regra com resultado numérico ou textual verificável** fica em `lib/` ou
  nos mapeadores de `services/`, testável sem React (NFR-09).
- **Sem bibliotecas de estado, roteamento ou data fetching** (ver seção 10).

---

## 2. Tech Stack

Tudo já está declarado em `package.json`. **Nenhuma dependência nova.**

| Tecnologia                         | Versão            | Uso                                                                         | Requisitos             |
| ---------------------------------- | ----------------- | --------------------------------------------------------------------------- | ---------------------- |
| TypeScript (`strict`)              | 6.0               | Linguagem; contratos verificados no build.                                  | NFR-09                 |
| React                              | 19.2              | Interface com componentes funcionais e hooks.                               | —                      |
| Vite                               | 8.0               | Servidor de desenvolvimento e build estático (`VITE_BASE` para o Pages).    | A-01                   |
| Tailwind CSS                       | 3.4               | Estilo; paleta do tema já em `tailwind.config.js`.                          | NFR-01, NFR-03         |
| Vitest + Testing Library + jsdom   | 4.1 / 16.3 / 29.1 | Testes unitários e de componentes.                                          | NFR-09                 |
| Playwright                         | 1.61              | E2E; projetos `chromium` (desktop) e `mobile` (iPhone 13, WebKit) já configurados. | NFR-01, NFR-06  |
| Biome                              | 2.5               | Lint (inclui regras recomendadas de acessibilidade) e formatação.           | NFR-02                 |
| pnpm / Node                        | 11.8 / ≥ 22       | Gerenciador de pacotes e runtime de desenvolvimento.                        | —                      |
| APIs nativas do navegador          | —                 | `fetch`, `AbortController`, `URLSearchParams`, `Intl`.                      | dispensam dependências |

---

## 3. Project Structure

```text
src/
├── main.tsx                 # monta <App /> e importa index.css
├── index.css                # diretivas do Tailwind
├── App.tsx                  # composição das áreas e estado da unidade
├── fixtures/
│   └── weather.ts           # mock tipado temporário do módulo 06
├── components/
│   ├── SearchForm.tsx
│   ├── CityResults.tsx
│   ├── UnitToggle.tsx
│   ├── CurrentWeatherCard.tsx
│   ├── ForecastList.tsx
│   ├── StatusMessage.tsx
│   └── Attribution.tsx
├── hooks/
│   └── useWeather.ts
├── services/
│   ├── http.ts
│   ├── geocoding.ts
│   └── forecast.ts
├── lib/
│   ├── validation.ts
│   ├── units.ts
│   ├── format.ts
│   ├── weatherCodes.ts
│   └── errorMessages.ts
└── types/
    └── weather.ts
tests/
├── setup.ts                 # jest-dom (já referenciado por vite.config.ts)
├── fixtures/
│   └── openMeteo.json       # respostas/cenários compartilhados por unit e E2E
├── unit/                    # *.test.ts(x)
└── e2e/                     # *.spec.ts
```

`src/fixtures/weather.ts` só alimenta a demonstração do módulo 06. Na integração
(T-21), remover seu import e os controles/estados temporários de `App`; remover
o arquivo se não houver consumidor. `tests/fixtures/openMeteo.json` permanece
como dado de teste, sem ser importado pela aplicação real. Ver ciclo em §5.1.

| Arquivo                           | Responsabilidade                                                                                     | Cobre                                       |
| --------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `components/SearchForm`           | Campo com rótulo visível "Cidade" e botão "Buscar"; valida com `validateQuery`, mostra a mensagem local com `role="alert"` e só então chama `onSearch`. | FR-01, AC-01.1 a AC-01.5, EC-01, EC-02, EC-12, NFR-02 |
| `components/CityResults`          | Lista de até 5 `<button>` cujo texto (e nome acessível) é `formatCityLabel`; rótulos longos quebram linha; `key` = `city.id`. | FR-02, AC-02.1, AC-02.2, AC-02.4, AC-02.5, EC-12 |
| `components/UnitToggle`           | Dois botões com texto °C/°F, nomes acessíveis "Celsius" e "Fahrenheit" e `aria-pressed`; sempre visível. | FR-05, AC-05.1, AC-05.6, EC-13              |
| `components/CurrentWeatherCard`   | Rótulo da cidade e os seis dados atuais.                                                              | FR-03, AC-03.1                              |
| `components/ForecastList`         | Grid responsivo de até 5 dias (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-5`).                           | FR-04, AC-04.1 a AC-04.3                    |
| `components/StatusMessage`        | Texto de estado (inicial, carregando, vazio, erro) anunciado e botão opcional **Tentar novamente**.    | FR-06, AC-06.1 a AC-06.6                    |
| `components/Attribution`          | Rodapé sempre visível "Dados: Open-Meteo", com link em nova aba.                                      | FR-07, AC-07.1, AC-07.2, NFR-10             |
| `hooks/useWeather`                | Estados de busca e clima, seleção automática, nova tentativa e cancelamento.                          | AC-02.3, AC-03.4, AC-06.5, EC-09 a EC-11    |
| `services/http`                   | `fetchJson` com tempo-limite e classificação de erros.                                                | NFR-05, EC-05 a EC-07                       |
| `services/geocoding`, `forecast`  | Montam as URLs e mapeiam as respostas.                                                                | FR-02 a FR-04, EC-03, EC-04, EC-08          |
| `lib/validation`                  | `validateQuery`.                                                                                      | AC-01.3 a AC-01.5, EC-12                    |
| `lib/units`                       | Conversão e formatação de temperatura.                                                                | AC-03.2, AC-04.4, AC-05.2, AC-05.5, EC-14   |
| `lib/format`                      | Demais grandezas, datas, rótulo da cidade e `—`.                                                       | Seção 2.1, AC-02.4, AC-04.2, EC-08, NFR-08  |
| `lib/weatherCodes`                | Tabela 2.2 da spec.                                                                                   | AC-03.3, EC-15                              |
| `lib/errorMessages`               | Texto em pt-BR por tipo de erro.                                                                      | AC-06.4, NFR-08                             |

Todo elemento interativo (campo, botões, itens da lista, seletor de unidade e
link de crédito) tem área de toque mínima de **44 × 44 px** (NFR-01, US-07).

---

## 4. Data Model

### 4.1 Tipos (`src/types/weather.ts`)

```ts
/** Unidade de exibição da temperatura (FR-05). */
export type Unit = 'celsius' | 'fahrenheit';

/** Cidade retornada pelo geocoding (FR-02). */
export interface City {
  id: number; // id do provedor; key estável na lista
  name: string;
  admin1: string | null; // estado/região; pode faltar (AC-02.4)
  country: string | null;
  latitude: number;
  longitude: number;
}

/** Clima atual (FR-03). `null` = valor ausente na resposta (EC-08). */
export interface CurrentWeather {
  temperatureC: number | null;
  weatherCode: number | null; // código WMO (tabela 2.2)
  humidityPercent: number | null;
  windSpeedKmh: number | null;
  pressureHpa: number | null; // ao nível do mar
  precipitationMm: number | null;
}

/** Um dia da previsão (FR-04). */
export interface ForecastDay {
  date: string; // 'YYYY-MM-DD', data local da cidade
  minTemperatureC: number | null;
  maxTemperatureC: number | null;
  weatherCode: number | null;
  precipitationSumMm: number | null;
  windSpeedMaxKmh: number | null;
}

/** Resultado do forecast. `daily[0]` é sempre "Hoje" (AC-04.5). */
export interface WeatherData {
  current: CurrentWeather | null;
  daily: ForecastDay[]; // 0 a 5 dias, em ordem crescente de data
}

/** Categoria de falha exibida ao usuário (AC-06.4). */
export type ServiceErrorKind = 'network' | 'timeout' | 'rate-limit' | 'server';

/** Resultado da validação do texto de busca (FR-01). */
export type QueryValidation =
  | { ok: true; query: string } // texto já aparado
  | { ok: false; reason: 'empty' | 'too-short' | 'too-long' };
```

Regras do modelo:

- Temperaturas sempre em °C (sufixo `C` nos nomes); nenhum valor convertido é
  armazenado.
- Ausência é sempre `null`; nunca `undefined` ou `NaN` (EC-08).
- Sem campos que a spec não exibe (hora de atualização, fuso, população etc.).

Os tipos de estado (`SearchState`, `WeatherState`) estão na seção 7.

### 4.2 Assinaturas (sem implementação)

```ts
// lib/validation.ts
export declare function validateQuery(raw: string): QueryValidation; // 2 a 100 após trim

// lib/units.ts
export declare function celsiusToFahrenheit(celsius: number): number; // sem arredondar
export declare function formatTemperature(celsius: number | null, unit: Unit): string; // '24°C' | '74°F' | '—'

// lib/format.ts
export declare function formatCityLabel(city: City): string; // 'Curitiba, Paraná, Brasil'
export declare function formatDayLabel(date: string, index: number): string; // 'Hoje, 18/11' | 'qua, 19/11'
export declare function formatPercent(value: number | null): string; // '62%'
export declare function formatWindSpeed(kmh: number | null): string; // '14 km/h'
export declare function formatPressure(hpa: number | null): string; // '1013 hPa'
export declare function formatPrecipitation(mm: number | null): string; // '2,4 mm'

// lib/weatherCodes.ts
export declare function describeWeatherCode(code: number | null): string; // 'Chuva' | 'Condição indisponível'

// lib/errorMessages.ts
export declare function errorMessage(kind: ServiceErrorKind): string;

// services/http.ts
export declare class ServiceError extends Error {
  readonly kind: ServiceErrorKind;
  constructor(kind: ServiceErrorKind);
}
export declare function fetchJson(
  url: string,
  options?: { signal?: AbortSignal; timeoutMs?: number }, // padrão 10_000
): Promise<unknown>;

// services/geocoding.ts
export declare function searchCities(query: string, signal?: AbortSignal): Promise<City[]>;
export declare function mapGeocodingResponse(json: unknown): City[];

// services/forecast.ts
export declare function getWeather(city: City, signal?: AbortSignal): Promise<WeatherData>;
export declare function mapForecastResponse(json: unknown): WeatherData;
```

### 4.3 Regras de formatação

| Regra                | Decisão                                                                                                                                         | Spec            |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Arredondamento       | `Math.round` **depois** da conversão. Normalizar `-0` para `0`: `Math.round(-0.4)` produz `-0`, e o `Intl` o formata como `-0`.                  | 2.1, EC-14      |
| Datas                | Interpretar `'YYYY-MM-DD'` como data de calendário (`Date.UTC`) e formatar com `timeZone: 'UTC'`. Nunca `new Date('YYYY-MM-DD')` no fuso do navegador: em São Paulo, `2025-11-19` vira 18/11. | AC-04.2, AC-04.5, R-04 |
| Dia da semana        | `Intl` em pt-BR devolve `qua.`; remover o ponto final.                                                                                          | AC-04.2         |
| Rótulo "Hoje"        | Pelo índice (`index === 0`), nunca comparando com o relógio do dispositivo.                                                                     | AC-04.5         |
| Precipitação         | `Intl.NumberFormat('pt-BR')` com exatamente 1 casa decimal (`2,4`).                                                                              | 2.1             |
| Rótulo da cidade     | Unir com `, ` apenas as partes não vazias (`name`, `admin1`, `country`).                                                                         | AC-02.4         |
| Valor ausente        | Qualquer formatador recebe `null` e devolve `—`.                                                                                                 | EC-08           |

---

## 5. Data Flow

### 5.1 Implementação por etapa do laboratório

| Etapa | Execução | Validação da entrega |
| --- | --- | --- |
| 06 — UI com mock | Tipos e funções puras → componentes por props → composição T-13 com fixture tipada e estado temporário. Sem services/hook como pré-requisitos. | Inspecionar UI completa, inicial/loading/vazio/erro/sucesso, callbacks, conversão e responsividade; zero requisições às APIs. Não comprova integração. |
| 07 — API real | Transporte T-20 → geocoding/forecast → hook T-07 → substituição do mock em T-21. | Remover import/controles da demonstração, verificar válido/vazio/offline e retry reais. `unit` continua em `App`; apenas busca/clima migram ao hook. |
| 08 — Testes | Setup/fixtures T-26 → libs/services/hook/componentes → E2E. | Suítes determinísticas com mocks no nível correto; executar testes e cobertura informativa, sem dependência de rede real. |
| 09 — Hardening | A11y/contraste → resiliência/edge cases → medições e matriz complementar. | Corrigir falhas, repetir suites afetadas e registrar evidências; ver protocolo/checklists em §9.3/§9.4. |

Os IDs e nomes concretos estão no [backlog](../tasks/weather-app-tasks.md).
A demo pode usar variável/controles locais de estado e callbacks simulados,
sem duplicar HTTP ou implementar uma segunda versão do hook. Após T-21, não
há modo mock, fallback de erro para fixture ou estados de busca/clima duplicados
em `App`. Componentes continuam apresentacionais; contratos finais não mudam.

### 5.2 Fluxo da aplicação integrada

O diagrama e a sequência abaixo descrevem o resultado do módulo 07, não
pré-requisitos para construir a UI do módulo 06.

```mermaid
flowchart TD
  U(["Usuário digita e confirma"]) --> V{"validateQuery"}
  V -- inválido --> M["Mensagem no SearchForm<br/>(sem requisição)"]
  V -- válido --> SL["search: loading"]
  SL --> G[["searchCities → Geocoding API"]]
  G -- erro --> SE["search: error<br/>Tentar novamente = mesma busca"]
  G -- 0 resultados --> SV["search: empty<br/>Nenhuma cidade encontrada"]
  G -- 1 resultado --> AUTO["search: success<br/>+ seleção automática"]
  G -- 2 a 5 resultados --> L["search: success<br/>CityResults"]
  L -- usuário escolhe --> SEL["selectCity"]
  AUTO --> SEL
  SEL --> WL["weather: loading<br/>dados anteriores saem da tela"]
  WL --> F[["getWeather → Forecast API"]]
  F -- erro --> WE["weather: error<br/>cidade visível; Tentar novamente = mesmo forecast"]
  F -- sucesso completo ou parcial --> WS["weather: success"]
  WS --> R["CurrentWeatherCard + ForecastList"]
  T(["UnitToggle"]) --> UN["unit (estado em App)"]
  UN --> R
```

Sequência:

1. `SearchForm` valida o texto. Se inválido, mostra a mensagem e não chama nada
   (AC-01.3, AC-01.4, EC-12).
2. `searchCities(query)` cancela a busca anterior e coloca `search` em `loading`.
3. O service chama o geocoding e mapeia a resposta; sem o campo `results`, o
   resultado é `[]`.
4. Zero resultados → `empty`. Um resultado → `success` e seleção automática
   (AC-02.3). Dois a cinco → `success`.
5. `selectCity(city)` cancela o forecast anterior e coloca `weather` em
   `loading` com a nova cidade; os dados anteriores deixam de ser exibidos
   (AC-03.4).
6. `getWeather(city)` leva `weather` a `success` ou `error`.
7. Na renderização, cada temperatura em °C passa por
   `formatTemperature(valor, unit)`. Trocar a unidade só re-renderiza; nenhum
   service é chamado (AC-05.3).

---

## 6. External APIs

As duas APIs usam `GET` por HTTPS, não exigem chave e liberam CORS.

### 6.1 Geocoding

`GET https://geocoding-api.open-meteo.com/v1/search`

| Parâmetro  | Valor                                                    | Motivo         |
| ---------- | -------------------------------------------------------- | -------------- |
| `name`     | texto validado, codificado por `URLSearchParams`         | FR-01, EC-04   |
| `count`    | `5`                                                      | FR-02          |
| `language` | `pt`                                                     | A-09           |
| `format`   | `json`                                                   | —              |

Resposta real, resumida (`name=Curitiba`; a API devolve 5 cidades homônimas):

```json
{
  "results": [
    {
      "id": 3464975,
      "name": "Curitiba",
      "latitude": -25.42778,
      "longitude": -49.27306,
      "country": "Brasil",
      "admin1": "Paraná",
      "timezone": "America/Sao_Paulo"
    },
    {
      "id": 8885001,
      "name": "Curitiba",
      "latitude": 19.10498,
      "longitude": -98.28768,
      "country": "México",
      "admin1": "Puebla",
      "timezone": "America/Mexico_City"
    }
  ],
  "generationtime_ms": 0.4
}
```

Sem resultados, a API **omite** `results`: `{"generationtime_ms": 0.08}`. O
mapeador trata isso como `[]` (EC-03).

| Campo da resposta              | `City`                 |
| ------------------------------ | ---------------------- |
| `id`                           | `id`                   |
| `name`                         | `name`                 |
| `admin1` (ausente → `null`)    | `admin1`               |
| `country` (ausente → `null`)   | `country`              |
| `latitude`, `longitude`        | `latitude`, `longitude` |

Itens sem `id`, `name`, `latitude` ou `longitude` são descartados.

### 6.2 Forecast

`GET https://api.open-meteo.com/v1/forecast`

| Parâmetro               | Valor                                                                                     | Motivo                 |
| ----------------------- | ----------------------------------------------------------------------------------------- | ---------------------- |
| `latitude`, `longitude` | da `City` selecionada                                                                     | FR-03, FR-04           |
| `current`               | `temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,pressure_msl,precipitation` | FR-03               |
| `daily`                 | `weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max`  | FR-04                  |
| `timezone`              | `auto`                                                                                    | A-05, AC-04.5          |
| `forecast_days`         | `5`                                                                                       | D-02                   |

As unidades padrão da API (°C, %, km/h, hPa, mm) já são as da seção 2.1; não há
parâmetros de unidade.

Resposta real, resumida (Curitiba):

```json
{
  "timezone": "America/Sao_Paulo",
  "current": {
    "time": "2026-11-27T22:00",
    "temperature_2m": 14.9,
    "relative_humidity_2m": 98,
    "weather_code": 80,
    "wind_speed_10m": 11.0,
    "pressure_msl": 1019.0,
    "precipitation": 0.5
  },
  "daily": {
    "time": ["2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01"],
    "weather_code": [80, 53, 51, 51, 55],
    "temperature_2m_max": [19.8, 17.5, 19.5, 22.8, 24.9],
    "temperature_2m_min": [13.0, 14.6, 15.6, 16.1, 16.5],
    "precipitation_sum": [5.1, 6.5, 0.9, 0.5, 4.6],
    "wind_speed_10m_max": [16.1, 15.5, 12.7, 12.7, 10.3]
  }
}
```

| Campo da resposta              | Tipo                                  |
| ------------------------------ | ------------------------------------- |
| `current.temperature_2m`       | `CurrentWeather.temperatureC`         |
| `current.weather_code`         | `CurrentWeather.weatherCode`          |
| `current.relative_humidity_2m` | `CurrentWeather.humidityPercent`      |
| `current.wind_speed_10m`       | `CurrentWeather.windSpeedKmh`         |
| `current.pressure_msl`         | `CurrentWeather.pressureHpa`          |
| `current.precipitation`        | `CurrentWeather.precipitationMm`      |
| `daily.time[i]`                | `ForecastDay.date`                    |
| `daily.temperature_2m_min[i]`  | `ForecastDay.minTemperatureC`         |
| `daily.temperature_2m_max[i]`  | `ForecastDay.maxTemperatureC`         |
| `daily.weather_code[i]`        | `ForecastDay.weatherCode`             |
| `daily.precipitation_sum[i]`   | `ForecastDay.precipitationSumMm`      |
| `daily.wind_speed_10m_max[i]`  | `ForecastDay.windSpeedMaxKmh`         |

Regras de mapeamento:

- Quantidade de dias = `min(daily.time.length, 5)`; valor ausente ou `null` em
  qualquer array vira `null` (AC-04.1, EC-08).
- `current` ausente → `current: null`; o card mostra a cidade e `—` nos campos.
- Sem `current` **e** sem `daily.time`, ou JSON que não é objeto →
  `ServiceError('server')`.
- Com `timezone=auto`, `daily.time[0]` já é o "hoje" da cidade (AC-04.5).

### 6.3 Erros e limites do provedor

- HTTP 400 devolve `{"error": true, "reason": "..."}` (parâmetro inválido; indica
  falha do app). Tratado como `server`; o `reason` não é exibido.
- HTTP 429 → `rate-limit`; demais respostas ≥ 400 → `server`.
- Plano gratuito: até 600 chamadas/min, 5.000/h e 10.000/dia por IP, uso não
  comercial e atribuição (A-06, FR-07). A busca só ao confirmar (A-04) mantém o
  volume baixo.

---

## 7. State Management

A tabela e os contratos abaixo são da aplicação integrada. No módulo 06,
`App` pode controlar temporariamente os cenários de preview com a fixture.
Essa exceção termina em T-21: busca/clima ficam exclusivamente em `useWeather`,
texto/validação em `SearchForm` e unidade em `App`. A troca de fonte de dados
não muda a unidade escolhida nem introduz persistência.

| Estado                                      | Onde vive                                   | Motivo                                                                                 |
| ------------------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------- |
| Texto digitado e mensagem de validação      | `SearchForm` (`useState` local)             | Só interessa ao formulário.                                                            |
| `search` e `weather`                        | `useWeather`, chamado uma vez em `App`      | Orquestração e cancelamento em um só lugar; props para baixo.                          |
| `unit`                                      | `App` (`useState<Unit>('celsius')`)         | Independe dos dados (EC-13); mantida entre cidades (AC-05.4); não persiste (A-07).     |

Tipos de estado (em `src/types/weather.ts`):

```ts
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
  retrySearch: () => void; // repete search.query (AC-06.5)
  retryWeather: () => void; // repete o forecast de weather.city (EC-09)
}
```

Decisões:

- **Duas fatias de estado** (`search` e `weather`), cada uma com os estados
  explícitos do desafio (`idle | loading | success | error | empty`, este só na
  busca). Isso permite manter a cidade visível com o forecast em erro (EC-09).
- **Uniões discriminadas**: combinações impossíveis (sucesso sem dados, erro sem
  cidade) não compilam.
- **Conversão derivada na renderização**: `formatTemperature(valorC, unit)`.
  Nenhum valor convertido fica no estado (FR-05, AC-05.3).
- **Cancelamento**: um `AbortController` por fatia. Nova busca cancela a busca
  anterior; nova seleção cancela o forecast anterior; desmontar cancela ambos.
  Depois de cada `await`, se o sinal foi abortado, o resultado é descartado
  (EC-11).
- **Nova busca não limpa o clima exibido** (decisão confirmada); o clima só
  muda quando uma cidade é selecionada (manual ou automaticamente).
- **A lista de resultados continua visível** depois da seleção (decisão
  confirmada).

Renderização em `App` (áreas independentes; `UnitToggle` e `Attribution` sempre
visíveis):

| Condição                              | Exibição                                                                           | Spec              |
| ------------------------------------- | ---------------------------------------------------------------------------------- | ----------------- |
| `search` e `weather` em `idle`        | `StatusMessage`: "Busque uma cidade para ver o clima."                             | AC-06.1           |
| `search.status === 'loading'`         | `StatusMessage`: "Buscando cidades…"                                               | AC-06.2           |
| `search.status === 'empty'`           | `StatusMessage`: "Nenhuma cidade encontrada."                                      | AC-06.3           |
| `search.status === 'error'`           | `StatusMessage` com a mensagem do tipo e **Tentar novamente** (`retrySearch`)      | AC-06.4, AC-06.5  |
| `search.status === 'success'`         | `CityResults`                                                                      | FR-02             |
| `weather.status === 'loading'`        | `StatusMessage`: "Carregando clima…"                                               | AC-06.2           |
| `weather.status === 'error'`          | Rótulo da cidade + mensagem + **Tentar novamente** (`retryWeather`)                | EC-09             |
| `weather.status === 'success'`        | `CurrentWeatherCard` + `ForecastList`                                              | FR-03, FR-04      |

---

## 8. Error Handling

| Situação                                    | Detecção                                                         | Tipo         | Mensagem proposta                                                          | Ação                                | Spec                  |
| ------------------------------------------- | ---------------------------------------------------------------- | ------------ | -------------------------------------------------------------------------- | ----------------------------------- | --------------------- |
| Texto vazio                                 | `validateQuery` → `empty`                                        | —            | "Digite o nome de uma cidade."                                             | Corrigir e buscar                   | AC-01.3, EC-01        |
| Texto curto                                 | `validateQuery` → `too-short`                                    | —            | "Digite pelo menos 2 caracteres."                                          | Corrigir e buscar                   | AC-01.4, EC-02        |
| Texto longo                                 | `validateQuery` → `too-long`                                     | —            | "Use no máximo 100 caracteres."                                            | Corrigir e buscar                   | EC-12                 |
| Sem resultados                              | `results` ausente ou vazio                                       | — (`empty`)  | "Nenhuma cidade encontrada."                                               | Nova busca                          | AC-06.3, EC-03        |
| Sem conexão                                 | `fetch` rejeita com `TypeError`                                  | `network`    | "Sem conexão. Verifique sua internet e tente novamente."                   | Tentar novamente                    | EC-05                 |
| Tempo esgotado                              | Sem resposta em `timeoutMs` (10 s)                               | `timeout`    | "A consulta demorou demais. Tente novamente."                              | Tentar novamente                    | EC-06, NFR-05         |
| Limite de uso                               | HTTP 429                                                         | `rate-limit` | "Muitas consultas em pouco tempo. Aguarde um instante e tente novamente."  | Tentar novamente                    | EC-07                 |
| Erro do provedor ou resposta inutilizável   | HTTP ≥ 400 (exceto 429) ou JSON sem estrutura mínima             | `server`     | "Serviço de clima indisponível no momento. Tente novamente."               | Tentar novamente                    | EC-07                 |
| Resposta parcial                            | Campo ausente/`null` ou menos de 5 dias                          | — (sucesso)  | `—` no campo                                                               | —                                   | AC-04.1, EC-08        |
| Condição desconhecida                       | Código fora da tabela ou `null`                                  | —            | "Condição indisponível"                                                    | —                                   | AC-03.3, EC-15        |
| Falha só no forecast                        | Erro em `getWeather`                                             | qualquer     | Mensagem do tipo, com a cidade visível                                     | Tentar novamente (só o forecast)    | EC-09                 |
| Resposta obsoleta                           | Sinal abortado por ação mais recente                             | —            | Nada é exibido                                                             | —                                   | EC-11                 |

Regras:

- **Nenhum detalhe técnico** (status HTTP, `reason`, stack) chega à interface
  (NFR-05, AC-06.4).
- **Cancelamento feito pelo app não é erro** e não altera o estado.
- **Sem nova tentativa automática**: o usuário decide, o que evita agravar um 429.
- **Anúncio para leitores de tela**: erros e mensagens de validação com
  `role="alert"`; inicial, carregando e vazio com `role="status"` (AC-06.6).
- **Texto do usuário é sempre texto**: renderizado por JSX, nunca por
  `dangerouslySetInnerHTML` (NFR-07, EC-04).

---

## 9. Testing Strategy

A maior parte dos testes fica em `lib/` e `services/` (rápidos e
determinísticos); componentes são testados integrados com services mockados; o
E2E cobre poucos fluxos completos.

### 9.1 Unitários e de componentes (Vitest)

| Arquivo (`tests/unit/`) | Alvo                                        | Casos                                                                                                        |
| ----------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `units.test.ts`         | `celsiusToFahrenheit`, `formatTemperature`  | AC-03.2 (23,6 → `24°C`), AC-05.2 (→ `74°F`), AC-04.4 (`58°F`, `80°F`), AC-05.5 (`32°F`, `14°F`), EC-14 (−0,4 → `0°C`), `null` → `—` |
| `format.test.ts`        | `formatDayLabel`, `formatCityLabel` e demais | AC-04.2 (`Hoje, 18/11`, `qua, 19/11`), AC-02.4, `2,4 mm`, EC-08 (`—`)                                       |
| `weatherCodes.test.ts`  | `describeWeatherCode`                       | Uma linha por grupo da tabela 2.2; AC-03.3; EC-15                                                            |
| `http.test.ts`          | `fetchJson` (com `fetch` mockado)           | 429, 500, 400, `TypeError`, tempo esgotado com `timeoutMs` pequeno, cancelamento externo                    |
| `geocoding.test.ts`     | `searchCities`, `mapGeocodingResponse`      | Parâmetros (`count=5`, `language=pt`); codificação de `São Paulo` e `a&b=c` (EC-04); sem `results` → `[]` (EC-03) |
| `forecast.test.ts`      | `getWeather`, `mapForecastResponse`         | Parâmetros (`timezone=auto`, `forecast_days=5`); resposta completa; campos ausentes (EC-08); 3 dias (AC-04.1); JSON inválido → `server` |
| `useWeather.test.ts`    | Hook com services mockados                  | AC-02.3, AC-03.4, AC-06.5, EC-09, EC-11 (resposta antiga que chega depois é descartada)                      |
| `App.test.tsx`          | Componentes reais, validação e integração com services mockados | AC-01.1 a AC-01.5; EC-12 (2/100 aceita, 1/101 rejeita); AC-02.1 a AC-02.5; AC-05.1 a AC-05.6 (troca não chama nenhum service); AC-06.1 a AC-06.6; AC-07.1/AC-07.2; EC-04/EC-08/EC-09/EC-13 |

Convenções (de `.github/instructions/testing.instructions.md`):

- Queries acessíveis (`getByRole`, `getByLabelText`).
- Testes de hook e componente mockam `src/services/`; testes de services mockam
  `fetch`. Nunca a API real.
- Fixtures JSON em `tests/fixtures/`, derivadas de respostas reais e
  compartilhadas com o E2E. O cenário de seleção automática usa uma fixture com
  **um** resultado, porque "Curitiba" real devolve cinco.

Agrupamento do laboratório: T-14 cobre conversão/geocoding; T-22,
formatação/códigos; T-23, transporte/forecast; T-24, hook; T-15, componentes;
T-16, E2E. A validação da busca é verificada na fronteira do formulário em
`App.test.tsx`, incluindo os limites de `validateQuery`; não é obrigatório
um arquivo separado para cada helper. `tests/setup.ts` e o JSON compartilhado
são preparados em T-26, sem importar a fixture de UI na aplicação integrada.

### 9.2 E2E (Playwright)

Todas as chamadas às duas APIs são interceptadas com `page.route` e respondidas
com fixtures. Os cenários rodam nos projetos `chromium` e `mobile`.

| Cenário (`tests/e2e/`)                                                                                   | Spec                         |
| -------------------------------------------------------------------------------------------------------- | ---------------------------- |
| Fluxo principal: buscar cidade com 1 resultado → clima e 5 dias → alternar para °F → `74°F`               | US-01, US-03, US-04, US-05   |
| Busca com `{}` no geocoding → vazio anunciado → nova busca disponível                                    | AC-06.3, EC-03               |
| Homônimos: `Santa Cruz` → 5 itens com região e país, sem seleção automática → escolher com Tab + Enter    | US-02, AC-02.1, AC-02.5, EC-10 |
| Erro de rede: rota abortada → mensagem → **Tentar novamente** → sucesso                                   | US-06, AC-06.4, AC-06.5      |
| Fuso: instante fixo 2025-11-18 01:00 UTC, navegador em `Pacific/Honolulu` → Tóquio `Hoje, 18/11`, São Paulo `Hoje, 17/11` | AC-04.5, R-04 |
| Largura de 320 px com fixture de nome longo: sem rolagem horizontal e o nome quebra linha                 | US-07, NFR-01, EC-12         |

Concentrar cenários em `weather.spec.ts` e `edge-cases.spec.ts`, incluindo
375×812 do roteiro e o perfil iPhone 13/WebKit existente. Não substituir o
projeto mobile por desktop; isso continua sem comprovar dispositivos reais.

### 9.3 Verificações manuais

| NFR     | Como verificar                                                                    |
| ------- | --------------------------------------------------------------------------------- |
| NFR-01  | Área de toque de 44 × 44 px conferida no DevTools, no viewport móvel.             |
| NFR-02  | Fluxo principal só com teclado e com leitor de tela; regras de a11y do Biome.     |
| NFR-03  | Contraste medido no DevTools sobre o fundo real dos cartões translúcidos.         |
| NFR-04  | Lighthouse (perfil móvel) sobre `pnpm build && pnpm preview`.                     |
| NFR-06  | Chromium e WebKit cobertos pelo E2E; Firefox e Edge verificados manualmente.      |

Protocolo de evidências:

- **NFR-01/02/03:** percorrer busca, escolha, unidade e retry por teclado e
  leitor de tela; registrar foco/anúncios. Medir alvos em CSS px e contraste
  por elemento sobre fundo efetivo, com ferramenta, razão e limite aplicável.
  Inspecionar 320–1920 px; lint e screenshots não substituem estas medições.
- **NFR-04:** build em preview, Lighthouse móvel/4G e trace/automação para
  observar os marcos definidos na spec §5.1. Registrar navegação → busca/
  unidade operacionais (≤ 3 s) e seleção → cidade/seis campos atuais
  renderizados (≤ 2 s), ferramenta, timestamps e rede. O segundo usa provedor
  disponível; mocks, score Lighthouse e duração HTTP isolada não são prova.
- **NFR-06:** separar a matriz de sessão (Chromium/mobile emulado) da matriz
  de aceite (duas últimas versões dos navegadores da spec). Registrar versão,
  SO/dispositivo, real/emulado e resultado por fluxo. Safari/iOS real, Android
  e versões indisponíveis exigem sessão complementar; não reduzir a matriz.
- **NFR-07/10:** revisar HTTPS, armazenamento, tratamento textual, origens
  de rede e termos de uso educacional/atribuição. Verificar a distribuição
  da licença da fonte Inter auto-hospedada descrita em §10.2.

Tempo de laboratório é indicativo. Se uma verificação não couber ou faltar
ambiente/ferramenta, registrar **pendente**, responsável e sessão complementar.
Não declarar conformidade final até obter evidência e corrigir falhas.

### 9.4 Comandos

`pnpm lint`, `pnpm build`, `pnpm test` e `pnpm test:e2e`. A cobertura
(`pnpm test:coverage`) é informativa, sem limite mínimo obrigatório.

Executar lint/build/unit em toda tarefa de código; em 08/09, também E2E.
Nos módulos 06/07, inspecionar os cenários da etapa e executar os testes já
existentes. Se a suíte/setup ainda não existir e `pnpm test` falhar, registrar
a saída como pendência de T-26 e dos testes do módulo 08, sem alterar o runner,
criar teste trivial ou anunciar que passou.

Avanço didático para a etapa seguinte não equivale a conclusão técnica nem
aceite final: as pendências continuam abertas. Em 08/09, suíte/setup e todos
os comandos devem estar operacionais; a aprovação da v1 exige testes,
verificações manuais e medições dos NFRs, não apenas o checklist automático.

---

## 10. Risks & Trade-offs

### 10.1 Decisões e alternativas

| Decisão                                         | Alternativa considerada                         | Motivo                                                                                                         |
| ----------------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Estado em um hook com `useState`/`useReducer`   | Redux, Zustand, Context                         | Um único consumidor (`App`) e estado pequeno.                                                                   |
| `fetch` nativo + `AbortController`              | TanStack Query, axios                           | Sem cache (A-03) nem nova tentativa automática; zero dependências. Custo: cancelamento escrito à mão, coberto por testes. |
| Duas fatias de estado                           | Uma máquina única para a tela toda              | EC-09 exige a cidade visível com o forecast em erro.                                                            |
| Conversão na renderização                       | Pedir °F à API (`temperature_unit`)             | AC-05.3 proíbe nova consulta; a seção 2.1 exige converter do valor original.                                    |
| Lista de `<button>`                             | Combobox ARIA com setas                         | AC-02.5 é atendido com Tab + Enter; o padrão combobox é mais complexo. Decisão confirmada.                       |
| Limite de 100 em `validateQuery`                | Atributo `maxLength`                            | `maxLength` trunca colagens sem avisar; a função é testável e mostra mensagem (EC-12).                          |
| `pressure_msl` (nível do mar)                   | `surface_pressure`                              | Comparável entre cidades e coerente com o exemplo `1013 hPa`; a de superfície cai com a altitude (Curitiba fica a ~900 m). |
| `timeoutMs` injetável em `fetchJson`            | `AbortSignal.timeout` fixo                      | Testável sem esperar 10 s e sem depender de fake timers.                                                        |
| `Math.round` (empate para +∞: −2,5 → −2)        | Empate para longe do zero                       | A spec não define empates; todos os exemplos dela passam. Decisão confirmada.                                   |
| Unidade não persistida                          | `localStorage`                                  | A-07.                                                                                                           |

### 10.2 Riscos técnicos

| Risco                                                                                      | Spec          | Mitigação                                                                                                  |
| ------------------------------------------------------------------------------------------ | ------------- | ---------------------------------------------------------------------------------------------------------- |
| Datas deslocadas ao interpretar `'YYYY-MM-DD'` no fuso do navegador                         | R-04          | Formatação em UTC sobre data de calendário (4.3); E2E com `timezoneId` diferente.                          |
| Exibir `-0°C` ou arredondar errado                                                          | R-05, EC-14   | Normalização de `-0`; testes com todos os exemplos numéricos da spec.                                      |
| Resposta antiga sobrescreve a tela                                                          | R-06          | `AbortController` por fatia e descarte após `await`; teste no hook.                                        |
| HTTP 429 no plano gratuito (limites por IP)                                                 | R-01          | Busca só ao confirmar; sem nova tentativa automática; mensagem específica.                                 |
| Contraste insuficiente nos cartões translúcidos                                             | R-09          | Texto claro sobre `night-900`, cartões `bg-white/5` com borda; medição manual (9.3).                       |
| Carregamento e licença da fonte Inter                                                        | NFR-04, NFR-07 | Inter auto-hospedada, com licença OFL distribuída; fallback de sistema e `font-display: swap`. Sem requisições do app ao Google Fonts. |
| Mudança no formato das respostas da Open-Meteo                                              | —             | Mapeadores isolados em `services/`, testados com fixtures; trocar de provedor afeta só essa camada.         |
