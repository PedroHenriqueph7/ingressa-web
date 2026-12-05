## 3. `task.md`

```markdown
# Plano de Execução em Fases — `ingressa-web`

## Fase 1: Fundação, Tokens e Camada Anti-Corrupção (ACL)
- [x] **1.1 Setup Base:** Validar estrutura de pastas (`app/`, `shared/`, `features/catalog/`), path alias `@/*` no `tsconfig.app.json` e `vite.config.ts`, e variável `VITE_API_BASE_URL` no `.env`.
- [x] **1.2 Design Tokens:** Consultar MCP do Figma para extrair paleta e tipografia; configurar fallback tokens no CSS principal (`src/index.css`).
- [x] **1.3 Infraestrutura HTTP:** Implementar `src/shared/api/apiError.ts` e `src/shared/api/httpClient.ts` (Axios com interceptor normalizando erros HTTP).
- [x] **1.4 Utilitários:** Implementar `src/shared/utils/formatters.ts` (`formatCurrencyBRL`, `formatEventShortDate` convertendo UTC para local, `formatDocument` para CNPJ/CPF) e adicionar assets de placeholder locais (`src/assets/figma/`).
- [x] **1.5 Contratos e ACL:** Criar `catalog.dtos.ts`, `catalog.models.ts`, `catalog.mappers.ts` e `catalog.api.ts` cobrindo banners, cards paginados e detalhes do evento.
- [x] **1.6 Hooks de Dados:** Implementar `useCatalogQueries.ts` (`useEventBanners`, `useEventsCatalog`, `useEventDetails`) com `staleTime` e regras de `retry` definidas no `design.md`.

## Fase 2: Roteamento e Shell de Navegação Responsivo
- [x] **2.1 Providers e Router:** Configurar `QueryClientProvider`, `ErrorBoundary` e rotas (`/`, `/events/:eventId`, fallback `*`) em `src/app/`.
- [x] **2.2 Navbar Responsiva:** Implementar `Navbar.tsx` com layout Desktop (1 linha) e Mobile (2 linhas), input de busca com debounce de `400ms` sincronizado com `?q=` na URL e redirecionamento para `/` quando acionado fora da vitrine.
- [x] **2.3 Header Mobile de Detalhes e Footer:** Implementar `MobileDetailsHeader.tsx` (`<- Detalhes do Evento`) e `Footer.tsx` (`© 2026 ingressa. Todos os direitos reservados.`).

## Fase 3: Tela de Vitrine (`CatalogHomePage`)
- [x] **3.1 Carrossel de Banners:** Implementar `HeroBannerCarousel.tsx` com pill condicional (`badge`), subtítulo formatado (`data • cidade`), navegação para `/events/{eventId}`, indicadores de slide, auto-play com pausa no hover e ocultação quando vazio.
- [x] **3.2 Barra de Filtros:** Implementar `EventFiltersBar.tsx` sincronizando `city` e `categoryId` com `URLSearchParams` e atualizando dinamicamente o subtítulo da seção (`"Encontre sua próxima experiência em {city}"`).
- [x] **3.3 Grid e Cards de Eventos:** Implementar `EventCard.tsx`, `EventCardSkeleton.tsx` e `EmptyEventsState.tsx` em grid responsivo (`4 cols` Desktop / `2 cols` Mobile) com paginação controlada por `is_last`.

## Fase 4: Tela de Detalhes do Evento (`EventDetailsPage`)
- [x] **4.1 Cabeçalho do Evento:** Implementar breadcrumb Desktop, imagem de capa com fallback, título, data/hora local, localização (`venue_name` ou endereço completo) e pill condicional de classificação indicativa (`policies?.age_rating`).
- [x] **4.2 Coluna de Conteúdo e Políticas:** Implementar `PoliciesSection.tsx` renderizando condicionalmente Descrição, Regras de Meia-Entrada (`half_price_rules`), Validação (`validation_rules`), Classificação Indicativa (`age_rating_details`), Informações do Promotor (CNPJ formatado) e Atendimento (`mailto:`).
- [x] **4.3 Card de Precificação:** Implementar `PricingCard.tsx` cobrindo os 3 estados (`ON_SALE`, `COMING_SOON`, `UNAVAILABLE`), ocultação condicional de `half_price` quando `null`, posicionamento sticky no Desktop e CTA inferior no Mobile.
- [x] **4.4 Tratamento de 404:** Implementar `EventNotFoundState.tsx` exibido quando a API retornar HTTP `404`.

## Fase 5: Testes Automatizados (Unitários + E2E)
- [x] **5.1 Testes Unitários (AAA):** Criar testes com Vitest + React Testing Library para `formatters.ts`, `catalog.mappers.ts`, `PricingCard.tsx` e `EventDetailsPage.tsx`.
- [x] **5.2 Testes E2E (POM):** Configurar Playwright com `CatalogHomePageObject` e `EventDetailsPageObject` testando filtragem, navegação da vitrine para detalhes, evento com meia-entrada e evento sem políticas opcionais.