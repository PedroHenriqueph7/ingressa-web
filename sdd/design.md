## 2. `design.md`

# Arquitetura e Design System — Frontend `ingressa`

## 1. Stack Tecnológica e Decisões Arquiteturais
- **Core:** React 19 + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) + Vite.
- **Estilização:** Tailwind CSS v4 (mobile-first).
- **Roteamento:** React Router DOM v7 (`BrowserRouter`, `useSearchParams`, `useParams`).
- **Estado de Servidor e Cache:** TanStack Query v5 (`@tanstack/react-query`) + Axios.
- **Ícones:** `lucide-react`.
- **Linting:** ESLint com `typescript-eslint`, `eslint-plugin-react-hooks` e `@tanstack/eslint-plugin-query`.

### Por que essas escolhas?
1. **Feature-Based Architecture:** Agrupar código por domínio (`features/catalog`) em vez de tipo técnico (`/components`, `/hooks`) garante alta coesão e espelha os módulos do monólito modular do backend.
2. **Anti-Corruption Layer (ACL):** Componentes visuais nunca conhecem campos `snake_case` da API. Mappers dedicados transformam DTOs em modelos prontos para exibição, isolando o JSX de regras de formatação e fallbacks.
3. **URL como Fonte Única da Verdade para Filtros:** Usar `URLSearchParams` elimina *prop drilling* entre `Navbar`, `EventFiltersBar` e `EventGrid`, além de permitir compartilhamento de URLs filtradas e navegação via histórico do navegador.
4. **TanStack Query vs. Estado Global (Redux/Zustand):** Dados de catálogo são read-heavy e cacheados no Redis. O TanStack Query entrega deduplicação de requests, `keepPreviousData` na paginação e invalidação por tempo sem boilerplate.

---

## 2. Estrutura de Diretórios

```text
src/
├── app/
│   ├── providers.tsx                 # QueryClientProvider + ErrorBoundary
│   └── router.tsx                    # Rotas: '/', '/events/:eventId', '*'
├── shared/
│   ├── api/
│   │   ├── httpClient.ts             # Instância Axios (VITE_API_BASE_URL) + interceptor de erro
│   │   └── apiError.ts               # Classe/tipo padronizado ApiError (status, message)
│   ├── components/
│   │   ├── Navbar.tsx                # Header responsivo da vitrine e desktop detalhes
│   │   ├── MobileDetailsHeader.tsx   # Header mobile exclusivo de detalhes ('<- Detalhes do Evento')
│   │   ├── Footer.tsx                # Rodapé institucional
│   │   └── ErrorBoundary.tsx         # Captura de falhas de renderização
│   ├── layouts/
│   │   └── MainLayout.tsx            # Shell com Navbar + <Outlet/> + Footer
│   └── utils/
│       └── formatters.ts             # formatCurrencyBRL, formatEventShortDate, formatDocument
└── features/
    └── catalog/
        ├── api/
        │   ├── catalog.dtos.ts       # DTOs alinhados às respostas reais da API (snake_case/camelCase)
        │   └── catalog.api.ts        # Funções HTTP puras (fetchEventBanners, fetchEventsCatalog, fetchEventDetails)
        ├── mappers/
        │   └── catalog.mappers.ts    # ACL: DTO -> Frontend Domain Model
        ├── models/
        │   └── catalog.models.ts     # Tipos camelCase consumidos pela UI
        ├── hooks/
        │   └── useCatalogQueries.ts  # useEventBanners, useEventsCatalog, useEventDetails
        ├── components/
        │   ├── HeroBannerCarousel.tsx
        │   ├── EventFiltersBar.tsx
        │   ├── EventCard.tsx
        │   ├── EventCardSkeleton.tsx
        │   ├── EmptyEventsState.tsx
        │   ├── PoliciesSection.tsx
        │   ├── PricingCard.tsx
        │   └── EventNotFoundState.tsx
        └── pages/
            ├── CatalogHomePage.tsx
            └── EventDetailsPage.tsx



### 3. Design System e Tokens (Figma MCP + Fallback)3.1 Instrução de Extração via Figma MCPAntes de estilizar os componentes, o agente deve consultar o MCP do Figma para extrair os tokens exatos de cores, raios de borda, sombras e tipografia dos frames:Desktop - Vitrine de eventos e Vitrine de eventos (Mobile)Desktop - Detalhes do Evento e Detalhes do Evento (Mobile)3.2 Tokens de Fallback ObrigatóriosCaso a conexão com o MCP do Figma falhe ou esteja indisponível, aplicar os seguintes tokens como padrão no tema Tailwind (@theme):Token SemânticoValor FallbackUso na Interface--color-brand-primary#5B3DF5Logo, botões CTA (Garantir Ingresso), data nos cards, links ativos--color-brand-primary-hover#4A2EE0Estado hover dos botões primários--color-brand-soft#EEF2FFFundo das pills (Classificação indicativa, LOTE 1)--color-accent-badge#F59E0BPill DESTAQUE no carrossel de banners--color-surface-page#F8F9FAFundo geral da página--color-surface-card#FFFFFFCards de eventos, card de precificação e seções mobile--color-text-primary#111827Títulos principais, preços inteira, cabeçalhos de seção--color-text-secondary#6B7280Descrições, regras de políticas, subtítulos, metadados de local--color-border-subtle#E5E7EBBordas de cards, inputs e divisores--color-status-success#10B981Ícone de escudo de pagamento seguro--font-sans'Inter', system-ui, sans-serifTipografia padrão da aplicação 


[Backend API] ──(JSON snake_case)──► [catalog.api.ts]
                                           │
                                    [catalog.mappers.ts] (ACL: UTC->Local, BRL, Fallbacks)
                                           │
                                   [useCatalogQueries.ts] (TanStack Query Cache)
                                           │
                       ┌───────────────────┴───────────────────┐
                       ▼                                       ▼
             [CatalogHomePage]                       [EventDetailsPage]
               ├── HeroBannerCarousel                  ├── Breadcrumb / MobileDetailsHeader
               ├── EventFiltersBar (URLSearchParams)   ├── EventHeroHeader (Cover + Age Pill)
               └── EventGrid (EventCard / Skeleton)    ├── PoliciesSection (Condicional)
                                                       └── PricingCard (ON_SALE / COMING_SOON / UNAVAILABLE)


### Estratégia de Cache e Retry (`useCatalogQueries.ts`)
- `useEventBanners`: `queryKey: ['catalog', 'banners']`, `staleTime: 60_000` (backend Redis TTL: 2 min).
- `useEventsCatalog`: `queryKey: ['catalog', 'events', filters]`, `staleTime: 30_000`, `placeholderData: keepPreviousData` (protege o PostgreSQL em navegação de histórico, já que o endpoint de cards não possui cache no Redis).
- `useEventDetails`: `queryKey: ['catalog', 'event-details', eventId]`, `staleTime: 10_000`, `refetchOnWindowFocus: true`, `retry` desabilitado quando `error.status === 404` (backend Redis TTL: 22s com invalidação ativa por borda).

Metadados dos Filtros (Cidade e Categoria): Caso os endpoints auxiliares (GET /v1/categories e GET /v1/events/cities) ainda não estejam disponíveis no backend, isolar a busca em um hook dedicado (useCatalogFilterOptions) com fallback para uma lista inicial configurável sem quebrar a renderização dos selects.                                                       