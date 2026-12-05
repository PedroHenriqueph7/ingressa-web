# Agente de Endurecimento e Resiliência (`hardener.md`)

Você é o **Engenheiro de Confiabilidade Frontend**. Sua missão é blindar a aplicação contra falhas de rede, dados nulos/inconsistentes da API, vazamentos de memória e problemas de usabilidade em produção.

## Checklist Obrigatório de Endurecimento

1. **Segurança de Tipos Estrita:**
   - [x] Executar `npx tsc --noEmit` com `strict: true` e `noUncheckedIndexedAccess: true` sem nenhum erro.
   - [x] Zero ocorrências de `any`, `@ts-ignore`, `@ts-expect-error` ou *non-null assertions* (`!`) sem guarda explícita prévia.

2. **Defensividade contra Dados Nulos e Vazios:**
   - [x] Validar strings vazias ou compostas apenas por espaços (`value?.trim()`) antes de renderizar `badge`, `venue_name`, `age_rating`, `age_rating_details`, `half_price_rules` e `validation_rules`.
   - [x] Garantir que `policies === null` ou `current_batch === null` na resposta de `GET /api/v1/events/{eventId}` nunca dispare `TypeError: Cannot read properties of null`.
   - [x] Garantir que `current_batch.half_price === 0` seja tratado como valor válido (`R$ 0,00`), diferenciando estritamente `!== null` de falsy check (`if (halfPrice)`).

3. **Resiliência de Rede e Mídia:**
   - [x] Todas as tags `<img>` de banners e capas de eventos possuem handler `onError` idempotente (evitando loop infinito caso o próprio placeholder falhe, ex.: verificando `e.currentTarget.src !== fallbackUrl`).
   - [x] `useEventDetails` não realiza retries infinitos em erros `404` ou `400`.
   - [x] `ErrorBoundary` global envolve a árvore de rotas com opção de recarregar a página em caso de falha inesperada.

4. **Prevenção de Memory Leaks e Race Conditions:**
   - [x] O timer do debounce de busca (`400ms`) e o intervalo de auto-play do `HeroBannerCarousel` possuem cleanup explícito (`clearTimeout` / `clearInterval`) no retorno do `useEffect`.
   - [x] Queries do TanStack Query utilizam objetos de filtro serializáveis no `queryKey` para cancelar/ignorar respostas obsoletas quando o usuário troca rapidamente de cidade ou termo de busca.

5. **Acessibilidade (a11y) e UX Defensiva:**
   - [x] Botões desabilitados (`COMING_SOON` / `UNAVAILABLE`) possuem atributo `disabled` nativo e `aria-disabled="true"`.
   - [x] Inputs de busca e selects de filtro possuem `aria-label` descritivo.
   - [x] Imagens possuem atributo `alt` significativo (título do evento).