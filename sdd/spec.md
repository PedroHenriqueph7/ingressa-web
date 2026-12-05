# Especificação Funcional e Técnica — Frontend `ingressa` (Vitrine e Detalhes de Eventos)

## 1. Visão Geral
Aplicação web responsiva (Desktop e Mobile) da plataforma de venda de ingressos **ingressa**, cobrindo a jornada pública de descoberta de eventos (Vitrine) e consulta de informações completas e disponibilidade de lotes (Detalhes do Evento).

---

## 2. Requisitos Funcionais (RF)

### RF-01: Cabeçalho e Navegação Responsiva
- **Vitrine (Desktop `>= 768px`):** Linha única contendo Logo `ingressa` (navega para `/`), link `Explorar eventos` (scroll suave até `#eventos-proximos`), campo de busca central (`Busque por artistas, eventos ou locais`), e links à direita `Login` e `Meus Pedidos`.
- **Vitrine (Mobile `< 768px`):** Linha superior com Logo `ingressa`, `Login` e `Meus Pedidos`; segunda linha com o campo de busca ocupando `100%` da largura.
- **Detalhes do Evento (Desktop `>= 768px`):** Mantém o cabeçalho padrão + Breadcrumb `Início > Detalhes do Evento` (`Início` navega para `/`).
- **Detalhes do Evento (Mobile `< 768px`):** Substitui o cabeçalho padrão por barra superior dedicada contendo botão voltar (`<-`) + título `Detalhes do Evento`. O clique em voltar executa `navigate(-1)` com fallback para `/` caso não haja histórico interno.

### RF-02: Carrossel de Banners em Destaque (`GET /api/v1/events/banners`)
- Exibir carrossel com imagem de fundo (`banner_image_url`), gradiente escuro de contraste, pill superior amarela, `title` em branco e subtítulo formatado (`{DD MMM • HH:mm} • {address_city}`). Para `COMING_SOON` e `UNAVAILABLE`, o selo indica respectivamente `VENDAS EM BREVE` e `INGRESSOS INDISPONÍVEIS`; nos demais casos usa `badge`, ocultando `ÚLTIMOS INGRESSOS` quando o estado não é `ON_SALE`.
- **Ação Principal:** Botão `Garantir Ingresso` para `ON_SALE`, ou `Ver detalhes` para os demais estados (Desktop); o clique em qualquer área do slide (Mobile) navega para `/events/{event_id}`. O link permanece habilitado, pois a validação de disponibilidade ocorre na tela de detalhes.
- **Controles:** Indicadores visuais de paginação no canto inferior esquerdo e rotação automática pausável no evento `onMouseEnter`.
- **Estado Vazio:** Se a API retornar lista vazia (`[]`), não renderizar o componente de carrossel (sem deixar espaço em branco).

### RF-03: Busca Textual e Filtros Sincronizados na URL
- **Sincronização de Estado:** Os filtros de cidade (`city`), categoria (`categoryId`), busca (`q`) e página (`page`) devem ser persistidos na URL via `URLSearchParams` (`/?city=São+Paulo&categoryId=1&q=aurora`).
- **Debounce de Busca:** O input de busca aplica debounce de `400ms` antes de atualizar `?q=` na URL. Se o usuário digitar na busca estando em `/events/:eventId` (Desktop), redirecionar automaticamente para `/?q={termo}`.
- **Seletores de Filtro:** Dropdown de Cidade (ex.: `São Paulo`) e Dropdown de Categoria (ex.: `Todas as categorias`). Ao selecionar uma cidade, o subtítulo da seção abaixo muda dinamicamente de `"Encontre sua próxima experiência"` para `"Encontre sua próxima experiência em {city}"`.
- **Opções de cidade:** Derivadas das cidades não vazias dos cards da página retornada, sem duplicatas e em ordem alfabética. A cidade selecionada permanece disponível mesmo se não constar na resposta. A lista pode ser incompleta porque a API pagina e filtra os resultados.
- **Opções de categoria:** Obtidas de `GET /api/v1/categories`, usando o ID retornado no filtro. O menu informa carregamento ou erro e permite tentar novamente; falhas não impedem a navegação na vitrine nem a limpeza do filtro.
- **Acessibilidade dos filtros:** As opções são apresentadas em menus estilizados com controles de seleção por teclado; `Escape` fecha o menu e devolve o foco ao botão.

### RF-04: Grid de Eventos e Paginação (`GET /api/v1/events`)
- Exibir seção `Eventos mais próximos` em grid responsivo: **4 colunas no Desktop** e **2 colunas no Mobile**.
- **Card de Evento:**
  - Imagem de capa (`cover_image_url`) em proporção `16:10` (`object-cover`).
  - Data e hora de início (`starts_at`) convertidas de UTC para o fuso local do navegador no formato `DD MMM • HH:mm` (ex.: `12 SET • 20:00`).
  - Título (`title`) limitado a 2 linhas (`line-clamp-2`).
  - Localização: ícone de pin + `venue_name` (quando nulo ou vazio, exibir `address_city` como fallback).
  - Quando `address_city` estiver ausente no retorno, usar `venue_name` se disponível; ocultar a localização se ambos estiverem ausentes.
  - Clique no card navega para `/events/{id}`.
- **Paginação / Ver Todos:** Controlada pelo campo booleano `is_last` da resposta paginada. O botão/ação `Ver todos +` carrega a próxima página (`page_number + 1`) enquanto `is_last === false`.
- **Estados:** Exibir 8 skeletons durante o carregamento inicial e um estado vazio (`EmptyEventsState`) com botão `Limpar filtros` quando `content` estiver vazio.

### RF-05: Cabeçalho da Tela de Detalhes (`GET /api/v1/events/{eventId}`)
- Exibir imagem de capa (`cover_image_url`), título (`title`), data/hora formatada (`DD MMM • HH:mm`) e localização (`venue_name`, ou fallback `{street}, {number} - {city}`).
- **Pill de Classificação Indicativa:** Exibir `Classificação indicativa: {policies.age_rating}` à direita do título (Desktop) ou abaixo do local (Mobile) **somente se `policies?.age_rating` não for nulo nem vazio**.

### RF-06: Seções Informativas e Renderização Condicional de Políticas
As seções abaixo devem ser renderizadas na coluna esquerda (Desktop) ou em cards empilhados (Mobile), ocultando individualmente qualquer bloco cujo campo correspondente seja `null` ou string vazia/em branco:
1. **Descrição do Evento:** Renderiza `description` (ocultar se `null`/vazio).
2. **Regras de Meia-Entrada e Acesso:** Renderiza `policies.half_price_rules` (**ocultar completamente se `policies == null` ou `policies.half_price_rules == null`/vazio**).
3. **Validação:** Renderiza `policies.validation_rules` (**ocultar completamente se `policies == null` ou `policies.validation_rules == null`/vazio**).
4. **Classificação Indicativa:** Renderiza `policies.age_rating_details` (**ocultar completamente se `policies == null` ou `policies.age_rating_details == null`/vazio**).
5. **Informações do Promotor:** Renderiza `"Produzido por: {organizer.name} (CNPJ: {organizer.document})"`.
6. **Atendimento:** Renderiza link clicável `mailto:{organizer.support_email}` exibindo `{organizer.support_email}`.

### RF-07: Card de Precificação e Estados de Venda (`current_batch` e `sales_status`)
- **Cenário 1 — `sales_status === 'ON_SALE'` e `current_batch !== null`:**
  - Pill superior com `{current_batch.name}` (ex.: `LOTE 1`) e título `Precificação ({current_batch.name})`.
  - Exibe `Ingresso Inteira` com `{current_batch.full_price}` formatado em BRL (`R$ 299,80`).
  - **Meia-Entrada Condicional:** Exibe `Ingresso Meia-Entrada` com `{current_batch.half_price}` formatado em BRL **somente se `current_batch.half_price !== null`**. Quando `null`, ocultar a linha de meia-entrada.
  - Exibe nota fixa: `"Nota: Taxa de conveniência da plataforma de 10% calculada na etapa de checkout."`
  - Botão CTA `Garantir Ingresso` habilitado (no Desktop dentro do card sticky à direita; no Mobile posicionado após os cards informativos).
- **Cenário 2 — `sales_status === 'COMING_SOON'` e `current_batch !== null`:**
  - Exibe nome do lote previsto e mensagem `"Vendas iniciam em {DD MMM • HH:mm}"` usando `current_batch.starts_at`.
  - Botão CTA desabilitado com texto `"Vendas em breve"`.
- **Cenário 3 — `sales_status === 'UNAVAILABLE'` ou `current_batch === null`:**
  - Oculta valores de ingresso e exibe `"Evento encerrado"` (se `status === 'FINISHED'`) ou `"Ingressos esgotados"`.
  - Botão CTA desabilitado com texto `"Esgotado"`.
- **Selo de Confiança:** Exibir abaixo do card/botão o texto `"Pagamento seguro e ingressos disponíveis em Meus Pedidos."` acompanhado de ícone de escudo.

### RF-08: Tratamento de Evento Não Encontrado (`404 Not Found`)
- Quando `GET /api/v1/events/{eventId}` retornar HTTP `404` (ID inexistente ou evento em status `DRAFT`), renderizar tela dedicada `EventNotFoundState` informando que o evento não está disponível e oferecendo botão para voltar à vitrine (`/`).

---

## 3. Contratos de API (Backend Spring Boot)

As chamadas do frontend usam `/api/v1`. Em desenvolvimento, o Vite encaminha `/api` para `http://localhost:8080`, evitando CORS; `VITE_API_BASE_URL` pode ser definido para uma origem remota quando ela permitir CORS.

### 3.1 `GET /api/v1/events/banners`
- **Response `200 OK`:**

[
  {
    "event_id": "0192d40b-8d10-7389-9a12-a1b2c3d4e5f6",
    "badge": "DESTAQUE",
    "title": "Festival Aurora 2026",
    "banner_image_url": "[https://s3.amazonaws.com/bucket/events/banner-aurora.jpg](https://s3.amazonaws.com/bucket/events/banner-aurora.jpg)",
    "sales_status": "COMING_SOON",
    "sales_starts_at": "2026-12-02T23:00:00Z"
  }
]


### 3.2 GET /api/v1/events
Query Params: city (string, opcional), categoryId (number, opcional), q (string, opcional), page (number, default 0), size (number, default 12).

Response 200 OK:
{
  "content": [
    {
      "id": "0192d40b-8d10-7389-9a12-a1b2c3d4e5f6",
      "title": "Festival Aurora 2026",
      "coverImageUrl": "https://s3.amazonaws.com/bucket/cover-aurora.jpg",
      "startsAt": "2026-09-12T20:00:00Z",
      "endsAt": "2026-09-12T23:50:00Z",
      "addressCity": "São Paulo",
      "venueName": "Parque Villa Lobos"
    }
  ],
  "page": {
    "size": 12,
    "number": 0,
    "totalElements": 2,
    "totalPages": 1
  }
}

### 3.3 GET /api/v1/events/{eventId}
Path Param: eventId (UUIDv7).

Responses: 200 OK, 400 Bad Request (UUID inválido), 404 Not Found (inexistente ou DRAFT).

Payload 200 OK:

JSON
{
  "id": "0192d40b-8d10-7389-9a12-a1b2c3d4e5f6",
  "title": "Festival Aurora 2026",
  "description": "Descrição completa do evento.",
  "status": "PUBLISHED",
  "salesStatus": "ON_SALE",
  "startsAt": "2026-09-12T23:00:00Z",
  "endsAt": "2026-09-13T05:00:00Z",
  "coverImageUrl": "https://cdn.sua-plataforma.com.br/events/festival-aurora-2026.jpg",
  "category": { "id": 1, "name": "Festivais" },
  "organizer": {
    "name": "Aurora Entretenimento S.A.",
    "document": "45.123.890/0001-99",
    "supportEmail": "suporte@auroraentretenimento.com.br"
  },
  "location": {
    "venueName": "Parque Villa-Lobos",
    "street": "Av. Prof. Fonseca Rodrigues",
    "number": "2001",
    "neighborhood": "Alto de Pinheiros",
    "city": "São Paulo",
    "zipcode": "05461-010"
  },
  "policies": {
    "ageRating": "16 anos",
    "ageRatingDetails": "16 anos. Menores apenas acompanhados dos pais ou responsáveis legais.",
    "halfPriceRules": "Direito ao Benefício...",
    "validationRules": "A apresentação do documento comprobatório original..."
  },
  "currentBatch": {
    "id": "0192d40c-0001-7000-8000-000000000001",
    "name": "Lote 1",
    "fullPrice": 299.80,
    "halfPrice": 149.90,
    "availableQuantity": 120,
    "startsAt": "2026-05-01T15:00:00Z",
    "endsAt": "2026-08-01T14:59:59Z"
  }
}


### 4. Requisitos Não-Funcionais (RNF)

## RNF-01 (Fuso Horário e Moeda): Todas as datas recebidas em ISO-8601 UTC (Z) devem ser convertidas para o fuso horário local do cliente (pt-BR). Valores monetários devem usar Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).

- **RNF-02 (Sincronização de Cache Frontend vs. Backend):** O `staleTime` do TanStack Query deve atuar em cascata com a estratégia de cache do backend (Redis: `120s` para banners, `22s` para detalhes e sem cache distribuído para cards):
  - **Banners (`GET /api/v1/events/banners`):** `staleTime` de `60_000` ms (1 minuto).
  - **Detalhes (`GET /api/v1/events/{eventId}`):** `staleTime` de `10_000` ms (10 segundos) + `refetchOnWindowFocus: true` para capturar invalidações antecipadas de esgotamento de lote.
  - **Cards (`GET /api/v1/events`):** `staleTime` de `30_000` ms (30 segundos) em memória local do navegador para proteger o PostgreSQL durante navegação de ida e volta entre vitrine e detalhes (alterações de filtros invalidam automaticamente via mudança de `queryKey`).

## RNF-03 (Resiliência de Mídia): Imagens com URL nula ou falha de carregamento (onError) devem exibir placeholder local sem quebrar o layout dos cards ou banners.

## RNF-04 (Tipagem Estrita): Zero uso de any ou @ts-ignore. Os contratos da API, que podem conter campos em snake_case ou camelCase, devem ser isolados na camada api/ e mapeados para modelos de domínio camelCase antes de atingir componentes React.

```json