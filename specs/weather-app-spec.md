# Especificação de Produto — Weather App

> **Status:** aprovada para implementação da v1 educacional · **Fase:** Spec · **Entrada:**
> [`discovery.md`](./discovery.md)
>
> Esta spec descreve **o quê** o produto faz e **como é aceito**, sem prescrever
> implementação. A premissa adotada é uma **v1 educacional/não comercial,
> anônima e sem persistência**, com as decisões das seções 7 e 10.
> Aprovar esta spec autoriza implementar o escopo; não declara o produto
> implementado, testado, licenciado ou conforme aos NFRs.
>
> Convenção de IDs: `PE` persona · `D` decisão · `FR` requisito funcional ·
> `US` user story · `AC` critério de aceite · `NFR` requisito não-funcional ·
> `EC` edge case · `A` premissa · `R` risco · `OQ` pergunta em aberto.

---

## 1. Overview

### 1.1 Visão

Aplicação web de previsão do tempo para consulta pessoal rápida. O usuário busca
uma cidade e vê o **clima atual** e a **previsão de 5 dias**, podendo alternar
entre **Celsius** e **Fahrenheit**. A prioridade é a experiência em
**dispositivos móveis**.

### 1.2 Objetivos

1. Chegar ao clima de uma cidade em poucas interações (buscar → escolher → ver).
2. Mostrar a cidade **correta**, mesmo quando há cidades homônimas.
3. Funcionar bem em tela pequena (a partir de 320 px) e em desktop.
4. Nunca deixar o usuário sem resposta: sempre carregando, resultado, vazio ou
   erro com ação possível.

### 1.3 Personas (do discovery)

| ID    | Persona                | Objetivo                                                                 | Contexto de uso                      |
| ----- | ---------------------- | ------------------------------------------------------------------------ | ------------------------------------ |
| PE-01 | **Decisor do dia a dia** | Saber rápido o clima atual para decidir roupa ou guarda-chuva.           | Majoritariamente **mobile**.         |
| PE-02 | **Viajante planejador**  | Ver a previsão dos próximos dias para organizar a semana ou uma viagem.  | **Desktop** (planejamento) e mobile. |

### 1.4 Decisões herdadas do discovery

| ID   | Decisão                                                                    |
| ---- | -------------------------------------------------------------------------- |
| D-01 | Fonte de dados: **Open-Meteo** (geocodificação + previsão), **sem chave de API**. |
| D-02 | "5 dias" = **hoje + 4 dias seguintes**.                                    |
| D-03 | Unidade padrão: **Celsius**.                                               |
| D-04 | **Sem autenticação** e **sem persistência de servidor**.                   |
| D-05 | Idioma da interface: **pt-BR**.                                            |
| D-06 | **Sem geolocalização automática** na v1.                                   |

---

## 2. Functional Requirements

| ID    | Requisito                                                                                                                                                                                                                      | Stories        |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- |
| FR-01 | **Buscar cidade por nome.** O usuário digita o nome e confirma (tecla Enter ou botão de busca). O texto é aparado (espaços nas pontas removidos) e deve ter de **2 a 100 caracteres**.                                          | US-01          |
| FR-02 | **Listar e selecionar resultados.** A busca mostra até **5** cidades, cada uma com nome, região/estado (quando houver) e país. O usuário escolhe uma. Se houver **um único** resultado, ele é selecionado automaticamente.        | US-01, US-02   |
| FR-03 | **Exibir o clima atual** da cidade selecionada: identificação da cidade (nome, região/estado, país), temperatura, condição do tempo, umidade, vento, pressão e precipitação (valor atual informado pelo provedor, em mm).                                                   | US-03          |
| FR-04 | **Exibir a previsão de 5 dias** (hoje + 4 seguintes), ordenada por data. Cada dia mostra: data (o primeiro é rotulado **Hoje**; os demais, dia da semana), temperatura mínima e máxima, condição do tempo, precipitação total e vento máximo. | US-04          |
| FR-05 | **Alternar Celsius/Fahrenheit.** A troca atualiza **todas as temperaturas** exibidas (atual, mínimas e máximas), indica a unidade ativa e **não refaz** consultas à API. O controle fica disponível em qualquer estado da interface. O padrão é Celsius. | US-05          |
| FR-06 | **Estados da interface.** A interface exibe estado **inicial** (antes da primeira busca), **carregando**, **vazio** (sem resultados) e **erro** (com ação de tentar novamente).                                                  | US-06          |
| FR-07 | **Crédito à fonte.** A interface exibe, de forma visível, que os dados são do **Open-Meteo**, com link para a fonte, conforme a licença do provedor.                                                                            | US-03, US-04   |

### 2.1 Unidades e formatos de exibição

| Grandeza             | Unidade          | Formato                                                  |
| -------------------- | ---------------- | -------------------------------------------------------- |
| Temperatura          | °C (padrão) / °F | Inteiro arredondado, com símbolo (ex.: `24°C`, `74°F`).  |
| Umidade relativa     | %                | Inteiro (ex.: `62%`).                                    |
| Velocidade do vento  | km/h             | Inteiro (ex.: `14 km/h`).                                |
| Pressão atmosférica  | hPa              | Inteiro (ex.: `1013 hPa`).                               |
| Precipitação         | mm               | Uma casa decimal (ex.: `2,4 mm`).                        |
| Datas                | —                | Dia da semana abreviado e dia/mês em pt-BR (ex.: `qua, 19/11`); o primeiro dia exibe `Hoje, 18/11`. |

- A conversão °C → °F parte do **valor original do provedor** e só depois
  arredonda, para evitar erro acumulado.
- Vento, pressão e precipitação **não** mudam com a alternância (ver OQ-03).

### 2.2 Condições do tempo

A condição é derivada do código meteorológico (WMO) devolvido pelo provedor e
exibida **sempre como texto em pt-BR**; um ícone, se houver, é complementar.

| Código(s)        | Texto exibido               |
| ---------------- | --------------------------- |
| 0                | Céu limpo                   |
| 1                | Predominantemente limpo     |
| 2                | Parcialmente nublado        |
| 3                | Nublado                     |
| 45, 48           | Neblina                     |
| 51, 53, 55       | Garoa                       |
| 56, 57           | Garoa congelante            |
| 61, 63, 65       | Chuva                       |
| 66, 67           | Chuva congelante            |
| 71, 73, 75, 77   | Neve                        |
| 80, 81, 82       | Pancadas de chuva           |
| 85, 86           | Pancadas de neve            |
| 95               | Trovoada                    |
| 96, 99           | Trovoada com granizo        |
| Ausente/outro    | Condição indisponível       |

---

## 3. User Stories

| ID    | Persona | Story                                                                                                                                              | Requisitos      |
| ----- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| US-01 | PE-01   | Como **decisor do dia a dia**, quero buscar uma cidade pelo nome para chegar rapidamente ao clima dela sem navegar por menus.                       | FR-01, FR-02    |
| US-02 | PE-02   | Como **viajante planejador**, quero ver o estado/região e o país de cada resultado para escolher a cidade certa quando existem homônimas.          | FR-02           |
| US-03 | PE-01   | Como **decisor do dia a dia**, quero ver a temperatura, a condição e a precipitação atuais para decidir a roupa e se levo guarda-chuva.            | FR-03, FR-07    |
| US-04 | PE-02   | Como **viajante planejador**, quero ver a previsão dos próximos 5 dias para organizar a semana e a mala.                                           | FR-04, FR-07    |
| US-05 | PE-02   | Como **viajante planejador**, quero alternar entre °C e °F para entender o clima no padrão do destino sem fazer conversões de cabeça.               | FR-05           |
| US-06 | PE-01   | Como **decisor do dia a dia**, quero entender claramente quando algo deu errado e poder tentar de novo para não ficar sem resposta no celular.      | FR-06           |
| US-07 | PE-01   | Como **decisor do dia a dia**, quero usar o app confortavelmente no celular para consultar o tempo em movimento, com uma mão.                      | NFR-01, NFR-02  |

---

## 4. Acceptance Criteria

Formato **Dado / Quando / Então**. Os valores de exemplo servem de base para
testes automatizados.

### FR-01 — Buscar cidade por nome

- **AC-01.1** — *Dado* a tela inicial, *quando* o usuário digita `Curitiba` e
  pressiona Enter, *então* a busca é executada.
- **AC-01.2** — *Dado* o campo de busca, *quando* o usuário clica no botão de
  busca com `Curitiba` digitado, *então* o resultado é idêntico ao do Enter.
- **AC-01.3** — *Dado* o campo vazio ou só com espaços, *quando* o usuário tenta
  buscar, *então* nenhuma consulta é feita e uma mensagem informa que é preciso
  digitar o nome de uma cidade.
- **AC-01.4** — *Dado* um texto de 1 caractere (ex.: `a`), *quando* o usuário
  tenta buscar, *então* nenhuma consulta é feita e uma mensagem informa o mínimo
  de 2 caracteres.
- **AC-01.5** — *Dado* `  Curitiba  ` (com espaços nas pontas), *quando* o
  usuário busca, *então* a consulta usa `Curitiba`.

### FR-02 — Listar e selecionar resultados

- **AC-02.1** — *Dado* uma busca com vários resultados (ex.: `Santa Cruz`),
  *quando* a resposta chega, *então* a lista mostra no máximo 5 itens, cada um
  com nome, região/estado (se existir) e país.
- **AC-02.2** — *Dado* a lista de resultados, *quando* o usuário seleciona um
  item (clique, toque ou teclado), *então* o clima e a previsão **dessa**
  cidade são carregados.
- **AC-02.3** — *Dado* uma busca com exatamente 1 resultado, *quando* a resposta
  chega, *então* a cidade é selecionada automaticamente e o clima é carregado
  sem exigir novo clique.
- **AC-02.4** — *Dado* um resultado sem região/estado, *quando* a lista é
  exibida, *então* o item mostra nome e país, sem separadores soltos (ex.:
  sem `Cidade, , País`).
- **AC-02.5** — *Dado* a lista aberta, *quando* o usuário navega só pelo
  teclado (setas/Tab e Enter), *então* consegue percorrer e escolher um item.

### FR-03 — Exibir o clima atual

- **AC-03.1** — *Dado* uma cidade selecionada, *quando* os dados carregam,
  *então* a tela mostra nome, região/estado e país da cidade, temperatura,
  condição (texto), umidade, vento, pressão e precipitação, nas unidades da
  seção 2.1.
- **AC-03.2** — *Dado* temperatura atual de 23,6 °C, *quando* exibida em
  Celsius, *então* aparece `24°C`.
- **AC-03.3** — *Dado* o código meteorológico `61`, *quando* a condição é
  exibida, *então* o texto é `Chuva`; *dado* um código fora da tabela 2.2,
  *então* o texto é `Condição indisponível`.
- **AC-03.4** — *Dado* que o usuário seleciona outra cidade, *quando* os novos
  dados carregam, *então* os dados da cidade anterior deixam de ser exibidos.

### FR-04 — Exibir a previsão de 5 dias

- **AC-04.1** — *Dado* uma cidade selecionada e uma resposta completa do
  provedor, *quando* os dados carregam, *então* são exibidos exatamente
  **5 dias**: hoje e os 4 seguintes, em ordem crescente de data. Se o provedor
  devolver menos dias, são exibidos os dias recebidos (ver EC-08).
- **AC-04.2** — *Dado* a lista de dias, *quando* exibida, *então* o primeiro é
  rotulado `Hoje, 18/11` (rótulo no lugar do dia da semana, seguido da data) e
  os demais mostram dia da semana e data em pt-BR (ex.: `qua, 19/11`).
- **AC-04.3** — *Dado* cada dia da previsão, *quando* exibido, *então* mostra
  temperatura mínima, temperatura máxima, condição (texto), precipitação total
  e vento máximo.
- **AC-04.4** — *Dado* mínima de 14,2 °C e máxima de 26,8 °C, *quando* exibidas
  em Celsius, *então* aparecem `14°C` e `27°C`; em Fahrenheit, `58°F` e `80°F`.
- **AC-04.5** — *Dado* o instante fixo 2025-11-18 01:00 UTC, *quando* o "hoje"
  é determinado, *então* ele é o primeiro dia devolvido pelo provedor, no fuso
  da cidade (A-05): para Tóquio, `Hoje` = 18/11; para São Paulo, `Hoje` = 17/11.

### FR-05 — Alternar Celsius/Fahrenheit

- **AC-05.1** — *Dado* a aplicação recém-aberta, *quando* exibe temperaturas,
  *então* a unidade ativa é Celsius e está indicada na interface.
- **AC-05.2** — *Dado* temperatura atual de 23,6 °C exibida como `24°C`,
  *quando* o usuário alterna para Fahrenheit, *então* aparece `74°F` (conversão
  a partir do valor original, 74,48 °F).
- **AC-05.3** — *Dado* a previsão exibida, *quando* o usuário alterna a unidade,
  *então* **todas** as mínimas, máximas e a temperatura atual passam para a nova
  unidade, sem nova consulta de rede.
- **AC-05.4** — *Dado* Fahrenheit ativo, *quando* o usuário busca e seleciona
  outra cidade, *então* os novos valores já aparecem em Fahrenheit.
- **AC-05.5** — *Dado* `0°C` e `-10°C`, *quando* convertidos, *então* aparecem
  `32°F` e `14°F`.
- **AC-05.6** — *Dado* o controle de unidade, *quando* o usuário o aciona pelo
  teclado, *então* a troca funciona e a unidade ativa é anunciada.

### FR-06 — Estados da interface

- **AC-06.1** — *Dado* a primeira abertura, *quando* nenhuma busca foi feita,
  *então* a tela mostra uma orientação de como começar (ex.: "Busque uma
  cidade").
- **AC-06.2** — *Dado* uma consulta em andamento, *quando* aguarda resposta,
  *então* há indicação de carregamento visível até a resposta chegar.
- **AC-06.3** — *Dado* uma busca sem resultados (ex.: `xyzqwk`), *quando* a
  resposta chega, *então* é exibida a mensagem de que nenhuma cidade foi
  encontrada, e o campo continua disponível para nova busca.
- **AC-06.4** — *Dado* uma falha na consulta, *quando* ela ocorre, *então* é
  exibida uma mensagem clara, **sem detalhes técnicos**, que indica a causa
  (sem conexão, tempo esgotado, serviço indisponível ou limite de consultas;
  ver EC-05 a EC-07), e um botão **Tentar novamente**.
- **AC-06.5** — *Dado* o erro exibido, *quando* o usuário aciona **Tentar
  novamente**, *então* a mesma consulta é refeita **sem** redigitar o termo.
- **AC-06.6** — *Dado* qualquer estado (carregando, vazio ou erro), *quando*
  exibido, *então* o texto também é acessível a leitores de tela.

### FR-07 — Crédito à fonte

- **AC-07.1** — *Dado* qualquer estado com clima exibido, *quando* a tela é
  renderizada, *então* há texto visível "Dados: Open-Meteo" com link para
  `https://open-meteo.com/`.
- **AC-07.2** — *Dado* o link de crédito, *quando* acionado, *então* abre a
  página do provedor em nova aba.

---

## 5. Non-Functional Requirements

Metas **verificáveis em laboratório** (sem telemetria de produção, ver D-04).

| ID     | Categoria            | Requisito                                                                                                                                                              | Meta / verificação                                                                                     |
| ------ | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| NFR-01 | Responsividade       | Layout **mobile-first**, adaptado a tablet e desktop.                                                                                                                  | Sem rolagem horizontal de **320 px a 1920 px**; alvos de toque ≥ **44 × 44 px**; testes E2E em viewport de celular e de desktop. |
| NFR-02 | Acessibilidade       | Operável por teclado e leitor de tela; rótulos e papéis semânticos; mudanças de estado anunciadas; foco visível.                                                       | **WCAG 2.2 AA**; verificação automatizada e teste manual de teclado.                                    |
| NFR-03 | Contraste e tema     | Tema escuro com efeito de vidro (glassmorphism) sem prejudicar a leitura.                                                                                              | Contraste de texto ≥ **4,5:1** (≥ 3:1 para texto grande e componentes), medido **sobre o fundo real**, inclusive com blur e transparência. |
| NFR-04 | Performance          | Carregamento inicial rápido e consulta ágil.                                                                                                                           | Lighthouse com perfil móvel (4G simulada): carregamento inicial interativo em **≤ 3 s**; exibir o clima em **≤ 2 s** após a seleção, com o provedor disponível. |
| NFR-05 | Resiliência          | Falhas do provedor não derrubam a aplicação.                                                                                                                           | Tempo-limite de **10 s** por requisição; nenhuma tela em branco; nenhum erro técnico exposto ao usuário. |
| NFR-06 | Compatibilidade      | Navegadores modernos.                                                                                                                                                  | Duas últimas versões de Chrome, Edge, Firefox e Safari (desktop e iOS) e Chrome Android.               |
| NFR-07 | Privacidade/Segurança| O app não armazena nem rastreia dados do usuário (sem cookies de rastreamento) e não expõe credenciais no cliente; as consultas são enviadas ao provedor de dados por HTTPS; texto digitado nunca é interpretado como HTML. | Revisão estática e teste de entrada com caracteres especiais (EC-04).                                  |
| NFR-08 | Idioma               | Interface, datas e dias da semana em **pt-BR**.                                                                                                                        | Revisão de conteúdo; ausência de textos em inglês na interface (exceto marcas e nomes próprios).       |
| NFR-09 | Testabilidade        | Conversão de unidade, formatação e mapeamento de condições produzem resultado **determinístico** para a mesma entrada.                                                  | Testes unitários dos critérios AC-03.2, AC-03.3, AC-04.4, AC-05.2 e AC-05.5.                           |
| NFR-10 | Licenciamento        | Uso conforme os termos do provedor (uso não comercial, atribuição CC BY 4.0).                                                                                          | FR-07 atendido; ver A-06 e R-02.                                                                       |

---

### 5.1 Aprovação do escopo e aceite do produto

A implementação segue a sequência didática UI com mocks → API real → testes →
hardening. Mocks e estado temporário são meios de desenvolver a UI, não
evidência de atendimento dos requisitos de integração; devem sair do caminho
de execução da aplicação ao conectar a API.

O aceite final exige os ACs e NFRs acima, sem redução por tempo de laboratório.
Medições ou ambientes indisponíveis ficam **pendentes**, com responsável e
validação complementar, não aprovados por ausência de evidência.

Para NFR-04, o marco inicial de interatividade é a interface de busca visível
e habilitada, com handlers de busca e unidade operacionais. Medir desde o
início da navegação, em build de produção com perfil móvel/4G simulada.
O segundo intervalo começa na seleção da cidade e termina com sua identificação
e os seis campos de clima atual renderizados, usando placeholders quando
ausentes. Registrar método e timestamps; uma pontuação Lighthouse ou duração
HTTP isolada não substitui esses intervalos.

---

## 6. Edge Cases

| ID    | Situação                                                              | Comportamento esperado                                                                                                                                  |
| ----- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EC-01 | **Entrada vazia** ou só espaços.                                      | Ver AC-01.3.                                                                                                                                            |
| EC-02 | **1 caractere.**                                                      | Ver AC-01.4.                                                                                                                                            |
| EC-03 | **Cidade inexistente** (ex.: `xyzqwk`) ou geocodificação sem resultados. | Ver AC-06.3.                                                                                                                                         |
| EC-04 | **Caracteres especiais**, acentos e marcação (ex.: `São Paulo`, `<script>`, `Côte d'Ivoire`, `a&b=c`). | Acentos e apóstrofos funcionam; o texto é **sempre tratado como texto** (nunca HTML) e é codificado corretamente ao consultar; nada quebra a interface. |
| EC-05 | **Falha de rede** (sem conexão).                                      | Ver AC-06.4 e AC-06.5.                                                                                                                                  |
| EC-06 | **Timeout** (sem resposta em 10 s).                                   | Cancela a requisição, exibe erro "demorou demais" com **Tentar novamente**.                                                                              |
| EC-07 | **Erro do provedor** (resposta 5xx) ou **limite de uso excedido** (429). | Mensagem amigável distinguindo "serviço indisponível" de "muitas consultas, tente em instantes"; botão de nova tentativa.                              |
| EC-08 | **Resposta parcial**: faltam campos (ex.: sem vento ou sem pressão), algum dia incompleto ou menos de 5 dias na previsão. | O campo ausente mostra `—` e continua utilizável; os dias recebidos são exibidos (AC-04.1); nunca aparece `undefined`, `NaN` ou `null`.                  |
| EC-09 | **Falha parcial**: cidade encontrada, mas a consulta do clima falha.  | A cidade escolhida permanece visível, a área do clima mostra o erro com **Tentar novamente** (refaz só a consulta do clima).                            |
| EC-10 | **Cidades homônimas** (ex.: `Santa Cruz`, `Springfield`).             | Ver AC-02.1; nunca escolhe automaticamente quando há mais de um resultado.                                                                              |
| EC-11 | **Buscas em sequência rápida** ou troca de cidade durante carregamento. | Prevalece sempre a **última** ação do usuário; respostas antigas que chegam depois são descartadas e não sobrescrevem a tela.                          |
| EC-12 | **Nome muito longo** (ex.: 200 caracteres) ou cidade com nome extenso. | Entrada acima do máximo definido no FR-01 não é consultada; nomes longos de resultados quebram linha ou truncam sem estourar o layout (NFR-01).        |
| EC-13 | **Alternar unidade** antes de existir clima carregado ou durante o carregamento. | A preferência é registrada e aplicada quando os dados chegarem; não há erro.                                                                          |
| EC-14 | **Temperaturas negativas ou zero** na conversão e na exibição.        | Ver AC-05.5; `-0` nunca é exibido (mostra `0`).                                                                                                         |
| EC-15 | **Condição desconhecida** (código fora da tabela).                    | Ver AC-03.3.                                                                                                                                            |

---

## 7. Assumptions

Premissas adotadas para a v1 educacional. A recomendação aprovada mantém o
escopo existente: web anônima/não comercial, busca ao confirmar, sem cache
ou persistência, apenas temperatura conversível e datas no fuso da cidade.
As condições externas (internet, disponibilidade e termos do provedor)
ainda precisam ser verificadas no ambiente; não são fatos comprovados pela
aprovação. Mudanças nas premissas exigem revisão dos critérios associados.

| ID   | Premissa                                                                                                                                         | Se for falsa                                              | Ligada a |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- | -------- |
| A-01 | A solução é uma **aplicação web responsiva** acessada pelo navegador; não é app nativo nem PWA instalável.                                       | Mudam tecnologia, custo e prazo.                          | —        |
| A-02 | O uso é **anônimo**, individual, sem login (D-04).                                                                                              | Surge backend e gestão de identidade.                     | —        |
| A-03 | Há conexão com a internet; **sem modo offline** nem cache de dados na v1.                                                                       | Exige cache local ou PWA.                                 | OQ-04    |
| A-04 | A busca é executada **ao confirmar** (Enter/botão), não a cada tecla.                                                                           | Muda componente de busca, volume de consultas e testes.   | OQ-01    |
| A-05 | Datas e horários seguem o **fuso da cidade pesquisada** (fornecido pelo provedor); o "hoje" é a data local da cidade.                            | Dias deslocados e testes de data instáveis.               | OQ-07    |
| A-06 | O produto é para **fins educacionais/não comerciais**, dentro do plano gratuito do provedor (limites e atribuição).                              | Exige plano pago e revisão de D-01 (chave de API).        | OQ-06    |
| A-07 | A unidade escolhida e a última cidade **não persistem** entre sessões; ao reabrir, volta ao estado inicial em Celsius.                          | Exige armazenamento local e novos critérios.              | OQ-02    |
| A-08 | Vento (km/h), pressão (hPa) e precipitação (mm) permanecem **fixos**; só a temperatura alterna.                                                 | Exige conversão de outras grandezas.                      | OQ-03    |
| A-09 | Os nomes de cidade são solicitados ao provedor **em português**, quando disponível.                                                             | Muda a busca e a exibição de nomes.                       | OQ-05    |
| A-10 | A precisão da previsão é responsabilidade do provedor; o app apenas apresenta os dados.                                                         | Exige validação ou curadoria.                             | —        |
| A-11 | Os limites de **5** resultados (FR-02), **2 a 100** caracteres (FR-01) e **10 s** de timeout (NFR-05) são valores adotados por esta spec.          | Ajuste de critérios e testes.                             | —        |

---

## 8. Risks

Escala: probabilidade **Baixa / Média / Alta**; impacto **Baixo / Médio / Alto**.

| ID   | Risco                                                                                               | Prob. | Impacto | Mitigação                                                                                                           |
| ---- | --------------------------------------------------------------------------------------------------- | ----- | ------- | ------------------------------------------------------------------------------------------------------------------- |
| R-01 | Limite de requisições ou indisponibilidade do provedor.                                             | Média | Alto    | Erros com mensagem e nova tentativa (EC-07); busca só ao confirmar (A-04); tempo-limite (NFR-05).      |
| R-02 | Termos do provedor incompatíveis com uso comercial (gratuito é só não comercial e exige atribuição). | Média | Alto    | Uso educacional (A-06); crédito visível (FR-07); rever a fonte de dados se o uso deixar de ser não comercial.         |
| R-03 | Cidades homônimas levam à cidade errada.                                                            | Alta  | Médio   | Região e país na lista (FR-02); cidade sempre identificada (FR-03); sem seleção automática com vários resultados (EC-10). |
| R-04 | Fuso horário tratado incorretamente desloca "hoje" e os dias.                                       | Média | Médio   | Fuso da cidade (A-05); teste com cidades em fusos diferentes (AC-04.5).                                      |
| R-05 | Erro de conversão ou arredondamento entre °C e °F.                                                  | Baixa | Alto    | Converter a partir do valor original (2.1); exemplos testados (AC-05.2, AC-05.5, EC-14).       |
| R-06 | Respostas antigas sobrescrevem a tela após trocas rápidas.                                          | Média | Médio   | Descartar respostas obsoletas (EC-11).                                                              |
| R-07 | Rede móvel lenta ou instável.                                                                       | Alta  | Médio   | Estados de carregamento e erro (FR-06); tempo-limite (NFR-05).                                                       |
| R-08 | Inconsistência visual entre dispositivos e navegadores.                                             | Média | Médio   | Mobile-first (NFR-01); matriz de navegadores (NFR-06); E2E em viewports de celular e desktop.                         |
| R-09 | Contraste insuficiente por causa do efeito de vidro e transparência.                                | Média | Alto    | Medir contraste sobre o fundo real (NFR-03).                              |
| R-10 | Entrada do usuário interpretada como marcação (injeção de conteúdo).                                | Baixa | Alto    | Texto sempre tratado como texto (NFR-07, EC-04).                                                    |
| R-11 | Aumento de escopo (favoritos, mapas, alertas, geolocalização).                                      | Alta  | Médio   | Manter **Out of Scope**; novas demandas passam por priorização.                                                     |
| R-12 | Usuário atribui ao app a imprecisão da previsão.                                                    | Média | Baixo   | Exibir a fonte (FR-07); não prometer precisão além da oferecida.                                                    |

---

## 9. Out of Scope

Itens que **não** serão feitos na v1:

- **Geolocalização automática** (D-06) e pedido de permissão de localização.
- **Autenticação, contas de usuário e qualquer persistência em servidor** (D-04).
- **Favoritos, histórico de buscas e lembrar a última cidade** (ver OQ-02).
- **Modo offline, cache e PWA instalável** (ver OQ-04).
- **Aplicativo nativo** para lojas de aplicativos.
- **Previsão por hora**, alertas, notificações, mapas e radar.
- **Dados adicionais**: sensação térmica, índice UV, qualidade do ar, nascer e pôr do sol.
- **Outros idiomas** além de pt-BR; seletor de idioma.
- **Autocompletar/sugestões enquanto digita** (ver OQ-01).
- **Conversão de vento, pressão e precipitação** para unidades imperiais (ver OQ-03).
- **Analytics, telemetria e anúncios.**
- **Backend próprio ou proxy** para a API de dados.

---

## 10. Open Questions

As perguntas abaixo estão **resolvidas para o escopo da v1 educacional** com
as decisões recomendadas. Os IDs OQ são preservados para rastreabilidade;
reabrir uma decisão exige revisar os critérios e o plano.
OQ-08 mantém a matriz completa e WCAG 2.2 AA: disponibilidade de ferramentas
ou dispositivos afeta a execução da validação, não o requisito aprovado.

| ID    | Pergunta                                                                                                  | Decisão adotada para a v1                             | Impacto se a resposta mudar                                                              |
| ----- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| OQ-01 | A busca deve sugerir cidades **enquanto o usuário digita** ou só ao confirmar?                           | Só ao confirmar (A-04).                              | Muda FR-01, o volume de consultas (R-01) e os testes de busca.                           |
| OQ-02 | A unidade escolhida e/ou a última cidade devem ser **lembradas** no navegador entre visitas?             | Não lembrar (A-07).                                  | Exige armazenamento local, novos AC e tratamento de dados antigos.                      |
| OQ-03 | Vento, pressão e precipitação também devem mudar de unidade (mph, inHg, in) com a alternância?           | Não; só a temperatura (A-08).                        | Amplia FR-05, as formatações (2.1) e os testes de conversão.                            |
| OQ-04 | O app deve funcionar **offline** ou mostrar o último resultado sem conexão?                              | Não (A-03).                                          | Exige cache local ou PWA e novos cenários de erro.                                      |
| OQ-05 | Em que idioma aparecem os **nomes das cidades** nos resultados?                                          | Português, quando disponível (A-09).                 | Muda a busca e a exibição de nomes.                                                     |
| OQ-06 | O uso é estritamente **educacional/não comercial**, dentro do plano gratuito do provedor?                | Sim (A-06).                                          | Uso comercial exige plano pago, chave de API e revisão de D-01 e NFR-10.                |
| OQ-07 | O "hoje" e os dias da previsão seguem o **fuso da cidade** ou o do usuário?                              | Fuso da cidade (A-05).                               | Muda AC-04.2, AC-04.5 e os testes de data.                                              |
| OQ-08 | Qual a **matriz oficial** de navegadores e o nível de acessibilidade exigido?                            | Duas últimas versões (NFR-06) e WCAG 2.2 AA (NFR-02).| Muda a matriz de testes e o esforço de acessibilidade.                                  |

---

## 11. Traceability

Uma linha por User Story. Só IDs existentes; lacunas estão sinalizadas, sem
criar requisitos ou critérios.

| Story | Requisitos funcionais | Critérios de aceite                            | NFRs relevantes          |
| ----- | --------------------- | ---------------------------------------------- | ------------------------ |
| US-01 | FR-01, FR-02          | AC-01.1 a AC-01.5, AC-02.2, AC-02.3, AC-02.5   | NFR-02, NFR-04           |
| US-02 | FR-02                 | AC-02.1, AC-02.4                               | —                        |
| US-03 | FR-03, FR-07          | AC-03.1 a AC-03.4, AC-07.1, AC-07.2            | NFR-04, NFR-09, NFR-10   |
| US-04 | FR-04, FR-07          | AC-04.1 a AC-04.5, AC-07.1, AC-07.2            | NFR-08, NFR-09, NFR-10   |
| US-05 | FR-05                 | AC-05.1 a AC-05.6                              | NFR-02, NFR-09           |
| US-06 | FR-06                 | AC-06.3 a AC-06.6                              | NFR-02, NFR-05           |
| US-07 | — (só NFR)            | **Lacuna:** nenhum AC                          | NFR-01, NFR-02           |

**Lacunas sinalizadas**

- **US-07:** é coberta apenas pelas metas dos NFR-01 e NFR-02, sem critério
  Dado/Quando/Então. Os AC-02.5 e AC-05.6 tratam só de teclado.
- **AC-06.1 e AC-06.2** (estado inicial e carregamento) não estão ligados a
  nenhuma story: o FR-06 é citado apenas pela US-06, que trata de erro.
- **NFR-03, NFR-06 e NFR-07** não são citados por nenhuma story (são
  transversais).
