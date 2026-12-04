# Backlog de tarefas — Weather App

> **Fase:** Test/Review local · **Status:** integração e testes automatizados implementados;
> verificações manuais, revisão remota e entrega permanecem pendentes.
> Fontes: [spec](../specs/weather-app-spec.md), [plano](../plans/weather-app-plan.md)
> e [referência de numeração](../workshop/module-05-tasks/solution.md).

## Execução do laboratório

Seguir a ordem de apresentação: **UI completa com mock (06) → API real (07) →
testes (08) → hardening (09)**. Os IDs T-01 a T-18 correspondem às
responsabilidades da referência, não à ordem numérica de execução. Extras
separam a lista/atribuição, transporte, substituição do mock e verificações
que não cabem nas tarefas-base. Não há necessidade de implementar services
ou hook antes da UI.

No módulo 06, usar fixtures tipadas e estado temporário em `App` para
inspecionar inicial/loading/vazio/erro/sucesso, callbacks e conversão. Os
componentes recebem props; não fazem HTTP. T-21 substitui a simulação pelo
hook e remove a fixture do caminho de execução da aplicação; fixtures de
testes permanecem. Estado de unidade continua em `App`.

| Módulo e roteiro | Tarefas na ordem de execução | Nomes adotados conforme o plano |
| --- | --- | --- |
| 06 — [desafios](../workshop/module-06-ui/challenge.md) / [prompts](../workshop/module-06-ui/prompts.md) | T-01, T-02, T-03, T-04, T-08, T-09, T-10, T-11, T-12, T-19, T-13 | `SearchBar` → `SearchForm`; Loading/Error/Empty → variantes de `StatusMessage`; `CurrentWeather` → `CurrentWeatherCard`; `ForecastCard` incorporado em `ForecastList`. `CityResults` e `Attribution` completam a spec. `lib/temperature` → `lib/units`. |
| 07 — [desafios](../workshop/module-07-api/challenge.md) / [prompts](../workshop/module-07-api/prompts.md) | T-20, T-05, T-06, T-07, T-21 | `weatherService` → `http`, `geocoding` e `forecast`; `WeatherServiceError` → `ServiceError`. `useWeather` conserva o nome, com as duas fatias do plano. |
| 08 — [desafios](../workshop/module-08-testing/challenge.md) / [prompts](../workshop/module-08-testing/prompts.md) | T-26, T-14, T-22, T-23, T-24, T-15, T-16 | `temperature.test.ts` → `units.test.ts`; testes seguem os nomes dos módulos do plano. |
| 09 — [desafios](../workshop/module-09-hardening/challenge.md) / [prompts](../workshop/module-09-hardening/prompts.md) | T-17, T-18, T-25 | Revisar os componentes e services acima, sem criar camadas paralelas. |

**Prevalece a spec nas divergências do roteiro:** só o primeiro dia é Hoje;
os demais usam dia da semana, nunca Amanhã. Precipitação é mm, não probabilidade.
Ausência é `null` no modelo e `—` na UI, não zero inventado. Um único resultado
é selecionado automaticamente; homônimos exigem escolha. Resposta parcial
utilizável é sucesso, não erro apenas porque falta `current` ou um campo diário.
Cancelamento por nova ação não é timeout. Busca inválida é bloqueada pelo
formulário, não convertida silenciosamente em “nenhuma cidade encontrada”.

Cada tarefa tem critérios verificáveis; suas dependências precisam estar
concluídas. Agrupar testes relacionados não autoriza omitir cenários. Para
mudanças futuras em código, executar `pnpm lint`, `pnpm build`, `pnpm test`;
em 08/09 também `pnpm test:e2e`. Usar Node ≥ 22, pnpm 11.8 e dependências
existentes. Não criar testes triviais nem alterar o runner para ocultar falhas.
As limitações de tempo, ambiente e aceite estão ao final.

## Módulo 06 — UI completa com dados mock

**Situação:** T-01 a T-04, T-08 a T-13 e T-19 implementadas. A verificação
6.8 permite avanço didático ao 07 conforme plano §9.4, mas não está toda
verde: `pnpm test` não encontra suíte; T-26 e os testes do módulo 08 permanecem
pendentes. A integração/API e as verificações de hardening não foram executadas.

Evidências da entrega (2026-12-04):

| Verificação | Resultado observado |
| --- | --- |
| `pnpm lint` / `pnpm build` | Aprovados após habilitar parser Tailwind no Biome e tipos Vite para CSS. |
| `pnpm test` | Código de saída 1: `No test files found`. Nenhum teste trivial ou mudança de runner foi adicionado. |
| Busca e conversão no navegador | Vazio/espaços, 1/101 rejeitados; 2/100 aceitos; trim/Enter/clique, homônimos e retry conferidos. 23,6 → `24°C`/`74°F`, mín/máx → `58°F`/`80°F`; outros campos não mudam. |
| Cenários locais | Completo, parcial (3 dias), sem atual, vazio, erro de busca/clima e loading controlado verificados. Preferência em loading/entre cidades; recarga em Celsius. Zero requisições às APIs meteorológicas. |
| Layout em Chromium headless | 320, 375, 768, 1024 e 1920 CSS px, com nome longo, completo/parcial/erro/loading: `scrollWidth = clientWidth`; grid 2/3/5 colunas. Todos os controles medidos com altura ≥ 44 px e largura ≥ 49 px. |
| Contraste composto | 77 amostras de texto na tela completa: mínimo 6,65:1; bordas de controles mínimo 6,61:1; placeholder 7,45:1. Cálculo com cores computadas e composição alfa sobre o fundo uniforme efetivo. Não equivale a auditoria de todas as combinações/estados WCAG. |
| Teclado e datas | Tab/Enter/Espaço na busca/unidade/seleção/retry e foco visível de 2 px conferidos. Em Honolulu, `Hoje, 18/11` e `qua, 19/11` preservados. Roles e nomes acessíveis inspecionados; escuta com leitor de tela e demais navegadores ficam para T-17/T-25. |

O roteiro da demonstração foi substituído no README após a integração real.

## Evidências e pendências dos módulos 07–11

Registro de 2026-12-04; os resultados automatizados não substituem o aceite
manual nem as verificações em dispositivos reais.

| Etapa | Resultado e pendências |
| --- | --- |
| 07 — API | Integração implementada. Consultas HTTPS diretas aos endpoints reais retornaram cinco cidades para Curitiba e forecast com dados atuais e cinco dias. Falta conferir no navegador cidade válida, inexistente e offline → retry → recuperação sem interceptação. |
| 08 — Testes | `pnpm lint`, `pnpm build`, `pnpm test` (93 testes) e `pnpm test:coverage` passaram; cobertura informativa de instruções 95,87%. `pnpm test:e2e --workers=2`: 24 testes, incluindo 12 em Chromium e 12 em iPhone 13/WebKit emulado no Linux. O Playwright usa build WebKit alternativo pois o SO não é oficialmente suportado. T-26 e T-14 a T-16/T-22 a T-24 ainda precisam ser confrontadas integralmente com seus critérios, inclusive a ampliação das fixtures compartilhadas e casos específicos não testados. |
| 09 — Hardening | A fonte Inter foi auto-hospedada e sua licença distribuída; layout e alvos ≥ 44 × 44 px verificados automaticamente em 320 e 375 px nos dois projetos E2E. Permanecem pendentes auditoria completa de contraste e leitor de tela, inspeção dos demais estados e larguras, revisão integral EC-01 a EC-15 e medições dos NFRs. |
| 10 — Review | Revisão local identificou e corrigiu workflow do Pages apontando para um workflow inexistente e omitindo o site do workshop. PR, revisão automatizada remota, checks e feedback dependem de confirmação separada e ainda não ocorreram. |
| 11 — Delivery | Build com `VITE_BASE=/sdd-weather-app/app/` e montagem local serviram HTML, CSS, JS, favicon e markdown nas URLs esperadas. O workflow foi ajustado localmente; execução no GitHub, configuração do Pages e validação pública ainda não ocorreram. |

**Aceite complementar:** responsável pela validação: pessoa mantenedora do
projeto, em sessão complementar. Executar protocolo do plano §9.3 para
WCAG 2.2 AA com leitor de tela e contraste por elemento; Lighthouse móvel/4G
com os dois marcos de NFR-04; matriz completa das duas últimas versões e
dispositivos de NFR-06; confirmar termos atuais de uso e atribuição NFR-10.
Nenhum desses itens é considerado aprovado por ausência de evidência.

### T-01 — Definir tipos do domínio e fixture de UI

- **Tipo:** Data
- **Descrição:** preparar os contratos strict do plano e dados para construir a UI.
- **Requisitos:** FR-02 a FR-06; NFR-09; EC-08.
- **Dependências:** nenhuma.
- **Arquivos:** `src/types/weather.ts`, `src/fixtures/weather.ts` (temporário).
- **Critérios de aceite:**
  - Exportar `Unit`, `City`, `CurrentWeather`, `ForecastDay`, `WeatherData`,
    `ServiceErrorKind`, `QueryValidation`, `SearchState`, `WeatherState` e
    `UseWeatherResult` conforme as seções 4/7 do plano; estados inválidos são
    rejeitados pelo type-check.
  - Temperaturas originais em °C e valores ausentes `null`; nenhum campo extra.
  - Fixture contém cidade identificada, os seis dados atuais e cinco datas
    crescentes, com 23,6 °C atual, mínima 14,2 °C e máxima 26,8 °C.
    Disponibilizar também homônimos, região ausente e resposta parcial para preview.

### T-02 — Converter e formatar temperaturas

- **Tipo:** Data
- **Descrição:** implementar `celsiusToFahrenheit` e `formatTemperature`.
- **Requisitos:** FR-03, FR-04, FR-05; AC-03.2, AC-04.4, AC-05.2, AC-05.5;
  NFR-09; EC-08, EC-14.
- **Dependências:** T-01.
- **Arquivos:** `src/lib/units.ts`.
- **Critérios de aceite:**
  - Converter o valor original antes de `Math.round`: 23,6 → `24°C`/`74°F`;
    14,2/26,8 → `14°C`/`27°C` e `58°F`/`80°F`.
  - 0/−10 °C → `32°F`/`14°F`; conversão pura de 100/−40 °C → 212/−40 °F,
    sem arredondar ou alterar a entrada.
  - Normalizar zero negativo (−0,4 °C → `0°C`); `null` → `—` nas duas unidades.

### T-03 — Mapear códigos meteorológicos para texto

- **Tipo:** Data
- **Descrição:** implementar `describeWeatherCode` pela tabela 2.2 da spec.
- **Requisitos:** FR-03, FR-04; AC-03.3; NFR-08, NFR-09; EC-15.
- **Dependências:** nenhuma.
- **Arquivos:** `src/lib/weatherCodes.ts`.
- **Critérios de aceite:**
  - Todos os grupos WMO produzem os textos da spec; 61 → `Chuva`.
  - Código desconhecido/ausente → `Condição indisponível`.
    Ícones, se usados, são decorativos e não substituem o texto.

### T-04 — Formatar datas, cidades e grandezas

- **Tipo:** Data
- **Descrição:** implementar os formatadores da seção 4.3 do plano.
- **Requisitos:** FR-02, FR-03, FR-04; AC-02.4, AC-04.2, AC-04.5;
  NFR-08, NFR-09; EC-08.
- **Dependências:** T-01.
- **Arquivos:** `src/lib/format.ts`.
- **Critérios de aceite:**
  - Primeiro dia recebido → `Hoje, 18/11`; `2025-11-19` no índice seguinte
    → `qua, 19/11`, sem Amanhã. Interpretar calendário em UTC para não deslocar
    datas; Hoje depende do índice, não do relógio do dispositivo.
  - Cidade sem região produz `Curitiba, Brasil`, sem separadores soltos.
  - Formatar %, km/h e hPa como inteiros; precipitação com uma casa decimal
    pt-BR (`2,4 mm`); ausências → `—`, sem zero negativo.

### T-08 — Criar formulário de busca acessível

- **Tipo:** UI
- **Descrição:** implementar `SearchForm` e sua validação pura.
- **Requisitos:** FR-01; AC-01.1 a AC-01.5; NFR-01, NFR-02; EC-01, EC-02, EC-12.
- **Dependências:** T-01.
- **Arquivos:** `src/components/SearchForm.tsx`, `src/lib/validation.ts`.
- **Critérios de aceite:**
  - Formulário com `role="search"`, label visível `Cidade` e botão `Buscar`;
    Enter/clique entregam uma vez o termo aparado ao callback.
  - Vazio/espaços, 1 e 101 caracteres não acionam callback: mensagens
    `Digite o nome de uma cidade.`, `Digite pelo menos 2 caracteres.` e
    `Use no máximo 100 caracteres.`, com `role="alert"`.
  - 2/100 caracteres são aceitos; não truncar colagens silenciosamente.
    Campo/botão têm foco visível e alvo ≥ 44 × 44 px; não acessar services.

### T-09 — Apresentar estados inicial, loading, vazio e erro

- **Tipo:** UI
- **Descrição:** implementar as variantes de `StatusMessage`.
- **Requisitos:** FR-06; AC-06.1 a AC-06.6; NFR-01, NFR-02, NFR-08.
- **Dependências:** nenhuma.
- **Arquivos:** `src/components/StatusMessage.tsx`.
- **Critérios de aceite:**
  - Inicial/loading/vazio com `role="status"` e texto visível em pt-BR;
    erro com `role="alert"`, recebendo mensagem amigável por props.
  - `Tentar novamente` existe quando há callback e o chama uma vez por
    clique/teclado; alvo ≥ 44 × 44 px e foco visível. Sem callback, não criar botão inerte.

### T-10 — Exibir o clima atual

- **Tipo:** UI
- **Descrição:** implementar `CurrentWeatherCard` com props de cidade, clima e unidade.
- **Requisitos:** FR-03; AC-03.1 a AC-03.3; NFR-01, NFR-03; EC-08, EC-15.
- **Dependências:** T-01, T-02, T-03, T-04.
- **Arquivos:** `src/components/CurrentWeatherCard.tsx`.
- **Critérios de aceite:**
  - Exibir identificação, temperatura, condição textual, umidade, vento,
    pressão e precipitação com unidades da spec.
  - Mock com 23,6 °C, código 61, 62%, 14 km/h, 1013 hPa e 2,4 mm mostra
    `24°C`, `Chuva`, `62%`, `14 km/h`, `1013 hPa`, `2,4 mm`; em °F, `74°F`.
  - Clima atual ausente mantém cidade e placeholders; condição ausente
    usa fallback textual. Nomes longos não estouram o card; nenhum HTTP.

### T-11 — Exibir cartões de previsão responsivos

- **Tipo:** UI
- **Descrição:** implementar os cartões dentro de `ForecastList`, conforme o plano.
- **Requisitos:** FR-04; AC-04.1 a AC-04.5; NFR-01, NFR-03; EC-08.
- **Dependências:** T-01, T-02, T-03, T-04.
- **Arquivos:** `src/components/ForecastList.tsx`.
- **Critérios de aceite:**
  - Até cinco cartões, ordenados, com data, mínima/máxima, condição textual,
    precipitação total e vento máximo; usar Hoje somente no primeiro.
  - Cinco dias completos mostram cinco cartões; três dias mostram três;
    campos ausentes mantêm placeholders, sem fabricar dias.
  - Troca de unidade afeta todas as mínimas/máximas.
    Grid `grid-cols-2 sm:grid-cols-3 lg:grid-cols-5`, sem overflow a 320 px.

### T-12 — Criar controle acessível de unidade

- **Tipo:** UI
- **Descrição:** implementar `UnitToggle` controlado por props.
- **Requisitos:** FR-05; AC-05.1, AC-05.6; NFR-01, NFR-02; EC-13.
- **Dependências:** T-01.
- **Arquivos:** `src/components/UnitToggle.tsx`.
- **Critérios de aceite:**
  - Grupo rotulado e dois botões °C/°F, nomes acessíveis Celsius/Fahrenheit;
    exatamente um tem `aria-pressed="true"`.
  - Teclado/clique emite a unidade escolhida, inclusive sem dados.
    Controles têm foco visível e alvo ≥ 44 × 44 px; nenhum HTTP/armazenamento.

### T-19 — Completar lista de cidades e atribuição

- **Tipo:** UI
- **Descrição:** cobrir seleção de homônimos e crédito à fonte, ausentes da referência.
- **Requisitos:** FR-02, FR-07; AC-02.1, AC-02.2, AC-02.4, AC-02.5,
  AC-07.1, AC-07.2; NFR-01, NFR-02, NFR-10; EC-10, EC-12.
- **Dependências:** T-01, T-04.
- **Arquivos:** `src/components/CityResults.tsx`, `src/components/Attribution.tsx`.
- **Critérios de aceite:**
  - Até cinco botões com nome/região/país, key por id e callback com a cidade
    correta; Tab + Enter seleciona. Região ausente não deixa separadores;
    nomes longos quebram linha e os alvos têm ≥ 44 × 44 px.
  - `Dados: Open-Meteo` com link HTTPS ao provedor, nova aba e
    `rel="noopener noreferrer"`; link acessível e com foco/alvo adequados.

### T-13 — Montar a UI completa com mock

- **Tipo:** UI
- **Descrição:** compor a tela e demonstrar estados sem depender da API.
- **Requisitos:** FR-01 a FR-07; NFR-01, NFR-03; EC-08, EC-13.
- **Dependências:** T-01, T-08, T-09, T-10, T-11, T-12, T-19.
- **Arquivos:** `src/App.tsx`, `src/main.tsx`, `src/index.css`.
- **Critérios de aceite:**
  - Montar React e Tailwind com tema dark glassmorphism e layout completo:
    busca, seleção, clima atual, cinco dias, unidade e crédito.
  - Usar a fixture de T-01 e estado/controles temporários locais para observar
    inicial, loading, vazio, erro e sucesso. Callback de busca/seleção/retry
    atualiza a demonstração; zero chamadas às APIs, sem duplicar lógica HTTP.
  - Celsius inicial; troca atualiza atual e todas as mínimas/máximas do mock
    sem mudar vento/pressão/precipitação. Unidade/crédito sempre visíveis,
    inclusive antes dos dados ou durante loading; texto tratado como texto.
  - Inspecionar UI em 320/375 px e desktop; manter campo disponível para
    novas buscas nos cenários vazio/erro. Registrar que simulação não comprova
    integração real; T-21 substitui o estado temporário.

## Módulo 07 — Integração real com a Open-Meteo

### T-20 — Implementar transporte, timeout e mensagens de falha

- **Tipo:** Data
- **Descrição:** criar `ServiceError`, `fetchJson` e `errorMessage` do plano.
- **Requisitos:** FR-06; AC-06.4; NFR-05, NFR-08; EC-05 a EC-07, EC-11.
- **Dependências:** T-01.
- **Arquivos:** `src/services/http.ts`, `src/lib/errorMessages.ts`.
- **Critérios de aceite:**
  - HTTP 429 → `rate-limit`, demais falhas HTTP/JSON inválido → `server`,
    falha de conexão → `network`; mensagens distinguem as quatro categorias
    conforme o plano §8, sem status HTTP, stack ou `reason` na UI.
  - Requisição pendente é abortada em 10.000 ms com erro `timeout`;
    `timeoutMs` injetável permite teste rápido.
  - Respeitar sinal externo já abortado/durante chamada, liberar timers/listeners;
    cancelamento deliberado não é falha de conexão/timeout. Sem retry automático.

### T-05 — Consultar e mapear cidades

- **Tipo:** Data
- **Descrição:** implementar `searchCities` e `mapGeocodingResponse`.
- **Requisitos:** FR-01, FR-02; AC-02.1, AC-02.4; NFR-07; EC-03, EC-04.
- **Dependências:** T-01, T-20.
- **Arquivos:** `src/services/geocoding.ts`.
- **Critérios de aceite:**
  - GET HTTPS em geocoding com `name`, `count=5`, `language=pt`, `format=json`,
    codificados por `URLSearchParams`; propagar sinal.
  - Retornar até cinco cidades; opcionais ausentes → `null`; descartar itens
    sem id/nome/coordenadas válidos. Resposta válida sem `results` → `[]`;
    falha HTTP/JSON não vira lista vazia.
  - Receber termo já validado por T-08; acentos, apóstrofos e `a&b=c`
    preservam o texto sem criar parâmetros adicionais.

### T-06 — Consultar e mapear clima e previsão

- **Tipo:** Data
- **Descrição:** implementar `getWeather(city)` e `mapForecastResponse`.
- **Requisitos:** FR-03, FR-04; AC-04.1, AC-04.5; NFR-05; EC-08.
- **Dependências:** T-01, T-20.
- **Arquivos:** `src/services/forecast.ts`.
- **Critérios de aceite:**
  - GET HTTPS pelas coordenadas, com os campos `current`/`daily` do plano §6.2,
    incluindo `pressure_msl`, `timezone=auto`, `forecast_days=5`; unidades
    originais em °C, %, km/h, hPa e mm; propagar sinal.
  - Associar arrays diários por data; cinco dias completos → cinco,
    menos dias → apenas recebidos, limite cinco em ordem crescente.
    Ausentes/nulos/números não finitos → `null`.
  - `current` ausente mantém previsão utilizável; sem atual e sem datas,
    ou JSON não objeto, lançar `ServiceError('server')`. Nenhum zero inventado.

### T-07 — Orquestrar busca, seleção e forecast

- **Tipo:** Data
- **Descrição:** implementar o único hook `useWeather` com os contratos do plano.
- **Requisitos:** FR-02, FR-03, FR-06; AC-02.3, AC-03.4, AC-06.2, AC-06.5;
  EC-09, EC-10, EC-11.
- **Dependências:** T-01, T-05, T-06, T-20.
- **Arquivos:** `src/hooks/useWeather.ts`.
- **Critérios de aceite:**
  - Duas fatias: busca `idle/loading/empty/success/error`, clima
    `idle/loading/success/error`. Um resultado carrega automaticamente;
    vários esperam escolha; zero gera vazio sem forecast.
  - Nova busca cancela apenas busca anterior e conserva clima; nova seleção
    cancela forecast e remove dados antigos imediatamente. Lista continua
    visível; erro de forecast conserva cidade.
  - `retrySearch` repete termo; `retryWeather` repete só forecast da cidade.
    Falhas chegam ao estado de erro, sem dados vazios que ocultem problemas.
  - Um controlador por fatia; abortar na desmontagem e descartar resultados
    após cada `await` se obsoletos. Última ação prevalece mesmo se a promise
    antiga resolver depois; cancelamento pelo app não gera mensagem de erro.

### T-21 — Substituir a demonstração por dados reais

- **Tipo:** UI
- **Descrição:** conectar o hook à UI de T-13, sem reescrever componentes.
- **Requisitos:** FR-01 a FR-07; AC-03.4, AC-05.1 a AC-05.6,
  AC-06.1 a AC-06.6; EC-09, EC-13.
- **Dependências:** T-04, T-07, T-13, T-20.
- **Arquivos:** `src/App.tsx`, `src/fixtures/weather.ts` (remover se não usado).
- **Critérios de aceite:**
  - Usar `useWeather` uma vez; remover imports, estados e controles de
    simulação da aplicação. Fixtures só permanecem onde forem necessárias
    para testes; nenhuma resposta mock mascara erro real.
  - Renderizar áreas de busca/clima independentes conforme plano §7, com
    orientação inicial, loading, vazio, mensagens e retries correspondentes.
    Campo permite nova busca; cidade fica visível em falha só de forecast.
  - Manter `unit` em `App`: Celsius na abertura, preferência entre cidades,
    troca antes/durante loading e conversão de todas as temperaturas sem
    aumentar chamadas a nenhum endpoint; sem persistência.
  - Verificar manualmente cidade válida, inexistente e offline → retry →
    recuperação; se rede/API indisponível, registrar impedimento da integração,
    sem substituir o aceite por uma resposta de fixture.

## Módulo 08 — Testes determinísticos

Todos os arquivos de testes indicados devem executar sem falhas. Unitários
de services mockam `fetch`; hook/componentes mockam services; E2E intercepta
ambas as APIs com `page.route`. Nunca usar rede real nestas suítes. Queries
por papel/rótulo, sem sleeps fixos nem assertions em detalhes internos.

### T-26 — Preparar setup e fixtures compartilhadas de testes

- **Tipo:** Test
- **Descrição:** habilitar jest-dom no setup existente e dados comuns às suítes.
- **Requisitos:** FR-02, FR-03, FR-04; NFR-09; EC-03, EC-08, EC-10, EC-12.
- **Dependências:** nenhuma.
- **Arquivos:** `tests/setup.ts`, `tests/fixtures/openMeteo.json`.
- **Critérios de aceite:**
  - Setup referenciado pelo Vitest carrega jest-dom e garante limpeza entre casos.
  - JSON reúne respostas de geocoding com zero/um/cinco resultados, região
    ausente, nome longo e marcação textual; forecast completo, três dias,
    campos nulos/ausentes e datas locais para Tóquio/São Paulo.
  - Compartilhar as respostas entre unit e E2E; cenário de seleção automática
    tem exatamente um resultado, sem supor isso da Curitiba real.

### T-14 — Testar conversão e service de busca

- **Tipo:** Test
- **Descrição:** cobrir função pura e service com `fetch` mockado (P8.1/P8.3);
  T-22/T-23 completam libs e demais services.
- **Requisitos:** FR-01, FR-02, FR-03, FR-04, FR-05; AC-02.1, AC-03.2,
  AC-04.4, AC-05.2, AC-05.5; NFR-09; EC-03, EC-04, EC-14.
- **Dependências:** T-02, T-05, T-26.
- **Arquivos:** `tests/unit/units.test.ts`, `tests/unit/geocoding.test.ts`.
- **Critérios de aceite:**
  - Assertions exatas dos exemplos de T-02, incluindo `null`, zero negativo,
    −10, 100 e −40; conversão pura 23,6 → 74,48 com tolerância numérica.
    Falhar se converter Celsius já arredondado.
  - Service real com `fetch` mockado: sucesso, ausência de resultados,
    opcionais, itens inválidos, limite cinco e falha HTTP; não mockar o service.
  - Verificar parâmetros, sinal e codificação de `São Paulo`, apóstrofos e
    `a&b=c`; restaurar mocks entre casos. Entrada inválida sem rede é
    verificada na fronteira do formulário por T-15, não como vazio do service.

### T-22 — Testar formatação e condições meteorológicas

- **Tipo:** Test
- **Descrição:** completar os testes das libs com resultados textuais da spec.
- **Requisitos:** FR-02, FR-03, FR-04; AC-02.4, AC-03.3, AC-04.2, AC-04.5;
  NFR-08, NFR-09; EC-08, EC-15.
- **Dependências:** T-03, T-04, T-26.
- **Arquivos:** `tests/unit/format.test.ts`, `tests/unit/weatherCodes.test.ts`.
- **Critérios de aceite:**
  - Comparar rótulo sem região, `Hoje, 18/11`, `qua, 19/11`, unidades e
    `2,4 mm`; cada formatador numérico recebe `null` e retorna `—`.
  - Cobrir todos os códigos dos grupos WMO, 61 → `Chuva`, desconhecido/null
    → `Condição indisponível`; datas não dependem do relógio do dispositivo.

### T-23 — Testar transporte e forecast parcial

- **Tipo:** Test
- **Descrição:** completar o service com testes de erros, timeout e mapeamento.
- **Requisitos:** FR-03, FR-04, FR-06; AC-04.1, AC-04.5, AC-06.4;
  NFR-05; EC-05 a EC-08, EC-11.
- **Dependências:** T-06, T-20, T-26.
- **Arquivos:** `tests/unit/http.test.ts`, `tests/unit/forecast.test.ts`.
- **Critérios de aceite:**
  - Mock de `fetch`: 400/500/JSON inválido → server; 429 → rate-limit;
    `TypeError` de conexão → network. Usar transporte/service reais.
  - Relógio controlado: pendente aos 9.999 ms, abort e timeout aos 10.000 ms;
    cobrir timeout injetado, abort externo antes/durante e liberação de timers.
    Cancelamento externo não vira erro de rede/timeout nem dispara retry.
  - Verificar URL/campos/sinal e modelos: cinco/três dias, arrays parciais,
    números não finitos, `current` ausente; temperaturas originais em °C.
    JSON inutilizável → server, resposta parcial utilizável → sucesso.

### T-24 — Testar concorrência e recuperação no hook

- **Tipo:** Test
- **Descrição:** testar transições com services mockados e promises controladas.
- **Requisitos:** FR-02, FR-03, FR-06; AC-02.3, AC-03.4, AC-06.5;
  EC-09, EC-10, EC-11.
- **Dependências:** T-07, T-26.
- **Arquivos:** `tests/unit/useWeather.test.ts`.
- **Critérios de aceite:**
  - Zero/um/cinco resultados → zero/um automático/zero forecasts até escolha.
    Retry usa o argumento original e chama somente o service correspondente.
  - Busca nova conserva clima, seleção remove antigos, erro conserva cidade;
    resolver respostas de busca/forecast em ordem invertida não sobrescreve
    a última ação. Desmontagem aborta ambos sem atualização posterior.

### T-15 — Testar componentes, estados e unidade na UI

- **Tipo:** Test
- **Descrição:** testar a composição real com services mockados e queries acessíveis.
- **Requisitos:** FR-01 a FR-07; AC-01.1 a AC-01.5, AC-02.1 a AC-02.5,
  AC-05.1 a AC-05.6, AC-06.1 a AC-06.6, AC-07.1, AC-07.2;
  EC-01, EC-02, EC-04, EC-08, EC-09, EC-12, EC-13.
- **Dependências:** T-21, T-26.
- **Arquivos:** `tests/unit/App.test.tsx`.
- **Critérios de aceite:**
  - Enter/botão enviam termo aparado uma vez; vazio/espaços, 1 e 101
    caracteres não consultam; 2/100 são aceitos, com mensagens de T-08.
  - Inicial/loading/vazio/erro/sucesso têm texto/papéis corretos; loading
    persiste com promise pendente. Vazio permite nova busca; cada categoria
    de erro oferece retry correto, sem redigitar; falha só de clima mantém cidade.
  - Homônimos não selecionam automaticamente; escolher consulta a cidade
    certa. Região ausente, campos parciais e `<script>` como texto não quebram UI.
  - Alternar atual e todas as mínimas/máximas mostra os valores exatos de T-02;
    incluir 0°C → 32°F. Zero novas chamadas, outras grandezas intactas,
    `aria-pressed` correto e preferência aplicada antes/durante loading e entre cidades.
  - Nova montagem volta a Celsius; unidade/crédito presentes em todos os
    estados; link tem destino, nova aba e proteção corretos.

### T-16 — Testar o fluxo principal, vazio e mobile em E2E

- **Tipo:** Test
- **Descrição:** automatizar fluxos completos com respostas interceptadas.
- **Requisitos:** FR-01 a FR-07; AC-02.3, AC-02.5, AC-04.1, AC-04.5,
  AC-05.3, AC-06.3 a AC-06.5; NFR-01; EC-03, EC-05, EC-10, EC-12.
- **Dependências:** T-21, T-26.
- **Arquivos:** `tests/e2e/weather.spec.ts`, `tests/e2e/edge-cases.spec.ts`.
- **Critérios de aceite:**
  - Buscar → seleção automática → cidade/clima/seis dados atuais/cinco dias →
    Fahrenheit (`74°F`, `58°F`, `80°F`), sem novo request na troca.
  - `{}` de geocoding → vazio e nova busca disponível; rota abortada → erro →
    retry → sucesso. Homônimos são selecionáveis com Tab + Enter.
  - Rodar nos projetos `chromium` e `mobile` (iPhone 13/WebKit); incluir
    viewport 375×812 do roteiro e 320 px com nome longo, sem overflow,
    medindo documento e alvos ≥ 44 × 44 CSS px.
  - Fixar 2025-11-18 01:00 UTC e navegador em outro fuso: Tóquio →
    `Hoje, 18/11`, São Paulo → `Hoje, 17/11`; demais dias mantêm calendário.
    Todas as APIs são interceptadas e assertions aguardam condições, não sleeps.

## Módulo 09 — Hardening

### T-17 — Auditar acessibilidade, foco e contraste

- **Tipo:** UI
- **Descrição:** corrigir problemas de apresentação e interação encontrados na UI.
- **Requisitos:** NFR-01, NFR-02, NFR-03, NFR-08; AC-02.5, AC-05.6, AC-06.6.
- **Dependências:** T-15, T-16.
- **Arquivos:** `src/components/`, `src/index.css` (somente correções necessárias).
- **Critérios de aceite:**
  - Fluxo completo com teclado, foco visível/sem armadilhas; leitor de tela
    anuncia campo, unidade e estados. Biome sem erros; isso não substitui
    verificação manual WCAG 2.2 AA.
  - Medir contraste no fundo efetivo com blur/transparência: ≥ 4,5:1 texto
    comum, ≥ 3:1 texto grande/componentes; registrar razão e limite por elemento.
  - Inspecionar intervalo 320–1920 px e alvos ≥ 44 × 44 px; rótulos/datas
    em pt-BR. Corrigir falhas e repetir testes afetados.
    Ajustes de foco/`aria-busy` só se benéficos, sem roubar foco durante busca.

### T-18 — Consolidar resiliência e edge cases

- **Tipo:** Data/UI
- **Descrição:** revisar falhas reais e corrigir lacunas, sem duplicar o tratamento de erros.
- **Requisitos:** FR-01 a FR-06; NFR-05, NFR-07; EC-01 a EC-15.
- **Dependências:** T-06, T-07, T-09, T-14, T-15, T-16, T-23, T-24.
- **Arquivos:** `src/services/`, `src/hooks/useWeather.ts`, componentes afetados
  e arquivos de teste existentes.
- **Critérios de aceite:**
  - Offline/timeout/429/5xx não travam a UI: mensagens distintas, sem detalhes
    técnicos, e retry funcional após recuperação; falha de forecast refaz só forecast.
  - Confirmar placeholders sem `NaN`/`undefined`/`null` visível, menos dias,
    cidade em erro e última ação prevalecendo; não converter ausências em zero.
  - Conferir EC-01 a EC-15 contra T-14 a T-16/T-22 a T-24; adicionar só
    testes faltantes e regressões das correções. Cobertura é informativa,
    sem meta percentual; não substituir casos por pontuação.
  - Revisar HTTPS, texto nunca interpretado como HTML, ausência de credenciais,
    tracking, persistência de cidade/unidade e geolocalização.
    Rodar lint/build/unit/E2E; falhas ou verificações não executadas ficam explícitas.

### T-25 — Verificar desempenho, compatibilidade e condições de uso

- **Tipo:** Test
- **Descrição:** fechar os NFRs que exigem medição/ambiente além das suítes do laboratório.
- **Requisitos:** NFR-04, NFR-06, NFR-07, NFR-10; FR-07; A-06.
- **Dependências:** T-17, T-18.
- **Arquivos:** `tasks/weather-app-tasks.md` (registro compacto das evidências/pendências).
- **Critérios de aceite:**
  - Build em preview: Lighthouse móvel/4G, interatividade inicial ≤ 3 s;
    seleção → clima renderizado ≤ 2 s com provedor disponível. Registrar
    marcos, tempos, ferramenta e rede; não usar score ou fixture instantânea como prova.
  - Verificar duas últimas versões da matriz NFR-06, registrando versão/SO,
    ambiente real/emulado e resultado por fluxo. Chromium/WebKit não comprovam
    todas as versões de Chrome/Edge/Safari nem iOS real.
  - Revisar uso educacional/não comercial, atribuição/link CC BY 4.0 e
    tráfego externo, incluindo Google Fonts citado no plano.
    Se ambiente, ferramenta, definição ou tempo faltarem, manter o aceite
    correspondente pendente e encaminhar o ajuste abaixo, sem declarar conformidade.

## Rastreabilidade compacta

| Requisito | Implementação | Verificação |
| --- | --- | --- |
| FR-01 — Busca e validação | T-08, T-05, T-13, T-21 | T-14, T-15, T-16, T-18 |
| FR-02 — Resultados e seleção | T-01, T-04, T-19, T-05, T-07, T-21 | T-14, T-15, T-16, T-24 |
| FR-03 — Clima atual | T-01, T-02, T-03, T-04, T-10, T-06, T-07, T-21 | T-14, T-15, T-16, T-22, T-23 |
| FR-04 — Cinco dias | T-01, T-02, T-03, T-04, T-11, T-06, T-21 | T-14, T-15, T-16, T-22, T-23 |
| FR-05 — Unidade | T-02, T-12, T-13, T-21 | T-14, T-15, T-16 |
| FR-06 — Estados e retry | T-09, T-13, T-20, T-07, T-21 | T-15, T-16, T-23, T-24, T-18 |
| FR-07 — Atribuição | T-19, T-13, T-21 | T-15, T-16, T-25 |

Nenhum FR sem tarefa. NFR-01/02/03/08: T-13/T-16/T-17;
NFR-05/07: T-20/T-23/T-18; NFR-09: T-14/T-22/T-23/T-24;
NFR-04/06/10: T-25. ECs permanecem nos critérios das tarefas e na revisão T-18.
A tabela descreve rastreabilidade planejada; o estado e as evidências atuais
estão no registro dos módulos acima.

## Decisões adotadas e validações pendentes

Spec e plano estão aprovados para implementar a v1 educacional, não para
declarar o produto aceito. Não há redução de requisito. Registrar evidência,
falha ou “não executado” no fechamento; ausência de ambiente não significa sucesso.
Mudanças de escopo ou aceite ainda exigem revisão desses artefatos.

| Exigência / limite do laboratório | Decisão vigente / validação necessária |
| --- | --- |
| UI antes do hook e ciclo de vida das fixtures. | Plano §3/§5.1/§7 autoriza a demo temporária e sua remoção em T-21; §9.1 alinha os agrupamentos de testes, preservando contratos finais. |
| Módulos 06/07 executam `pnpm test` antes de criar a suíte/setup. | Plano §9.4 exige executar/reportar os comandos. Suíte ausente é pendência para 08, não teste aprovado; avanço didático não equivale a conclusão técnica. |
| Tempos indicativos 60/60/55/50 min não garantem todos os edge cases e auditorias. | Plano §9.3 prevê complemento com responsável/evidências faltantes. ACs/ECs permanecem como aceite final; tempo encerrado não conclui tarefa. |
| NFR-02/03: WCAG 2.2 AA, leitor de tela e contraste não se comprovam só com lint/E2E. | Executar o protocolo manual do plano §9.3 em T-17; falta de ferramenta/tempo mantém evidência pendente, sem reduzir os requisitos. |
| NFR-04: métricas ainda não medidas. | Spec §5.1 define os marcos; plano §9.3 define o protocolo. Executar T-25 com ferramentas/API disponíveis, mantendo ≤ 3 s/≤ 2 s. |
| NFR-06: projetos atuais não cobrem a matriz completa/dispositivos reais. | OQ-08 resolvida mantendo WCAG AA e duas últimas versões; plano §9.3 separa sessão/aceite. T-25 precisa de validação complementar das versões/ambientes faltantes. |
| NFR-07: fontes externas expõem IP; NFR-10 depende dos termos. | Inter está auto-hospedada no app; o site separado do workshop ainda usa Google Fonts. Verificar os termos e a atribuição em T-25; não afirmar ausência de terceiros no workshop. |
