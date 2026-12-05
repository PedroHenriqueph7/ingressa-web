# ingressa web

Frontend da plataforma **ingressa**. A aplicação apresenta uma vitrine de eventos, permite filtrar o catálogo e exibe informações e disponibilidade de cada evento. Se trata de um projeto de estudos pensando em simular uma plataforma com alto fluxo de vendas de Ingressos de cidades de todo o Brasil, com diversos tipos de categorias como Stand-ups, Teatro e Shows. Em desenvolvimento o Fluxo de Vendas
Backend responsavel por fornecer as APIs e infra da Plataforma se encontra aqui: https://github.com/PedroHenriqueph7/ticketing_sales_platform_services

## Funcionalidades

- Vitrine com banners de eventos em destaque e catálogo paginado.
- Busca por texto e filtros por cidade e categoria, sincronizados com a URL.
- Categorias carregadas da API. As cidades são extraídas dos cards retornados na página atual
- Página de detalhes com data, local, descrição, políticas e informações do lote de ingressos, quando disponíveis.
- Exibição dos estados de venda, incluindo vendas em breve e ingressos indisponíveis.
- Interface adaptada para desktop e celular, com estados de carregamento, erro e conteúdo vazio.

> **Escopo atual:** o projeto cobre a descoberta e a consulta de eventos. O botão de compra na página de detalhes ainda não está integrado a um fluxo de checkout.

## Tecnologias

- React e TypeScript
- Vite e Tailwind CSS
- React Router e TanStack Query
- Axios
- Vitest, Testing Library e Playwright

## Como executar

### Pré-requisitos

- Node.js e npm compatíveis com as dependências do projeto.
- API da ingressa em execução para carregar eventos e categorias. Por padrão, o servidor de desenvolvimento encaminha requisições `/api` para `http://localhost:8080`.

### Instalação e desenvolvimento

Na pasta do projeto, execute:

```bash
npm install
npm run dev
```

Abra o endereço informado pelo Vite no terminal, normalmente `http://localhost:5173`.

### Configuração da API

A variável opcional `VITE_API_BASE_URL` define a URL base usada pelo cliente HTTP. O arquivo [`.env.example`](.env.example) contém um exemplo. Com a variável vazia, as requisições usam a mesma origem e, no desenvolvimento, passam pelo proxy do Vite.

Para usar outra origem, crie um arquivo `.env` com, por exemplo:

```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

Nesse caso, configure CORS no backend para permitir a origem do frontend. O proxy descrito acima funciona no servidor de desenvolvimento; em produção ou na prévia, configure a URL da API ou um proxy no servidor de hospedagem.

## Integração com a API

| Endpoint | Uso |
| --- | --- |
| `GET /api/v1/events/banners` | Eventos em destaque |
| `GET /api/v1/events` | Catálogo paginado; aceita `city`, `categoryId`, `q` e `page` |
| `GET /api/v1/events/{eventId}` | Detalhes e informações de venda do evento |
| `GET /api/v1/categories` | Categorias disponíveis para o filtro |

O formato esperado dos dados está definido em [`catalog.dtos.ts`](src/features/catalog/api/catalog.dtos.ts).

## Comandos

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Executa a verificação de tipos e gera a versão de produção em `dist` |
| `npm run preview` | Serve localmente a versão gerada pelo build |
| `npm run lint` | Executa o ESLint |
| `npm test` | Executa os testes com Vitest |
| `npm run test:e2e` | Executa os testes de ponta a ponta com Playwright |

Para executar os testes E2E pela primeira vez, instale o navegador usado pelo Playwright:

```bash
npx playwright install chromium
npm run test:e2e
```

Os testes E2E usam respostas simuladas para a API e iniciam o servidor de desenvolvimento automaticamente, conforme [`playwright.config.ts`](playwright.config.ts).

## Estrutura do projeto

```text
src/
  app/                 Rotas e providers
  features/catalog/    API, componentes, hooks, modelos e páginas do catálogo
  shared/              Componentes, layout e utilitários compartilhados
  assets/              Imagens e ícones
e2e/                   Testes de ponta a ponta e fixtures
public/                Arquivos públicos
sdd/                   Documentação de especificação e design
```

As rotas principais são `/`, para a vitrine, e `/events/:eventId`, para os detalhes de um evento.
