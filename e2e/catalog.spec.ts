import { expect, test } from '@playwright/test'
import { mockCatalogApi } from './fixtures/mockCatalogApi'
import { bannersFixture, eventDetailsFixture, eventsFixture } from './fixtures/catalog'
import { CatalogHomePageObject } from './pages/CatalogHomePageObject'
import { EventDetailsPageObject } from './pages/EventDetailsPageObject'

test('loads the catalog and synchronizes city and search filters in the URL', async ({
  page,
}) => {
  // Arrange
  await mockCatalogApi(page)
  const catalogPage = new CatalogHomePageObject(page)

  // Act
  await catalogPage.goto()
  await expect(
    page.getByRole('heading', { name: 'Eventos mais próximos' }),
  ).toBeVisible()
  await expect(
    page.getByRole('link', {
      name: 'Ver detalhes de Festival Aurora 2026',
    }),
  ).toBeVisible()
  await catalogPage.expectGridColumns(4)
  await catalogPage.filterByCity('São Paulo')
  await catalogPage.filterByCategory('Teatro')
  await catalogPage.searchFor('aurora')

  // Assert
  await expect(page).toHaveURL(/city=S%C3%A3o\+Paulo/)
  await expect(page).toHaveURL(/categoryId=1/)
  await expect(page).toHaveURL(/q=aurora/)
  await expect(
    page.getByText('Encontre sua próxima experiência em São Paulo.'),
  ).toBeVisible()
})

test('supports styled filters with keyboard navigation and dismissal', async ({ page }) => {
  await mockCatalogApi(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?page=1')
  await expect(page.getByRole('link', { name: 'Ver detalhes de Festival Aurora 2026' })).toBeVisible()
  const city = page.getByRole('button', { name: 'Filtrar por cidade' })
  await city.focus()
  await page.keyboard.press('Enter')
  await expect(city).toHaveAttribute('aria-expanded', 'true')
  const options = page.getByRole('radiogroup', { name: 'Filtrar por cidade' })
  await expect(options).toBeVisible()
  await expect(options.locator('..')).toHaveCSS('border-radius', '14px')
  await expect(page.getByRole('radio', { name: 'Todas as cidades' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page).toHaveURL(/city=S%C3%A3o\+Paulo/)
  await expect(page).not.toHaveURL(/page=/)
  await expect(city).toBeFocused()
  await city.click()
  await page.keyboard.press('Escape')
  await expect(city).toHaveAttribute('aria-expanded', 'false')
  await expect(city).toBeFocused()
  await city.click()
  await page.getByRole('button', { name: 'Filtrar por categoria' }).click()
  await expect(city).toHaveAttribute('aria-expanded', 'false')
})

test('loads categories from the API and sends the selected category ID', async ({ page }) => {
  await mockCatalogApi(page)
  let releaseCategories: () => void = () => {}
  const gate = new Promise<void>((resolve) => { releaseCategories = resolve })
  await page.route('**/v1/categories', async (route) => {
    await gate
    await route.fulfill({ json: [
      { id: 3, name: 'Shows' },
      { id: 2, name: 'Stand-up' },
      { id: 1, name: 'Teatro' },
    ] })
  })
  const requestedEvents = page.waitForRequest((request) =>
    new URL(request.url()).pathname.endsWith('/v1/events') &&
    new URL(request.url()).searchParams.get('categoryId') === '2',
  )
  await page.goto('/?page=1')
  const trigger = page.getByRole('button', { name: 'Filtrar por categoria' })
  await trigger.click()
  await expect(page.getByRole('status')).toHaveText('Carregando categorias...')
  releaseCategories()
  const options = page.getByRole('radiogroup', { name: 'Filtrar por categoria' })
  await expect(options.getByRole('radio')).toHaveCount(4)
  await expect(options.getByText('Shows', { exact: true })).toBeVisible()
  await expect(options.getByText('Teatro', { exact: true })).toBeVisible()
  await options.getByText('Stand-up', { exact: true }).click()
  await requestedEvents
  await expect(page).toHaveURL(/categoryId=2/)
  await expect(page).not.toHaveURL(/page=/)
  await expect(trigger).toContainText('Stand-up')
  await page.reload()
  await expect(trigger).toContainText('Stand-up')
  await trigger.click()
  await expect(options.getByRole('radio', { name: 'Stand-up' })).toBeChecked()
  await options.getByText('Todas as categorias', { exact: true }).click()
  await expect(page).not.toHaveURL(/categoryId=/)
})

test('allows retrying failed category loading without blocking the catalog', async ({ page }) => {
  await mockCatalogApi(page)
  let available = false
  await page.route('**/v1/categories', async (route) => {
    if (!available) {
      await route.fulfill({ status: 503, json: { message: 'Indisponível' } })
      return
    }
    await route.fulfill({ json: [{ id: 3, name: 'Shows' }] })
  })
  await page.goto('/?categoryId=3')
  await expect(page.getByRole('link', { name: 'Ver detalhes de Festival Aurora 2026' })).toBeVisible()
  const trigger = page.getByRole('button', { name: 'Filtrar por categoria' })
  await trigger.click()
  const error = page.getByRole('alert').filter({ hasText: 'Não foi possível carregar as categorias.' })
  await expect(error).toBeVisible({ timeout: 15_000 })
  await expect(page).toHaveURL(/categoryId=3/)
  available = true
  await error.getByRole('button', { name: 'Tentar novamente' }).click()
  await expect(page.getByRole('radio', { name: 'Shows' })).toBeChecked()
  await expect(trigger).toContainText('Shows')
})

test('allows clearing a category absent from an empty response', async ({ page }) => {
  await mockCatalogApi(page)
  await page.route('**/v1/categories', (route) => route.fulfill({ json: [] }))
  await page.goto('/?categoryId=999')
  const trigger = page.getByRole('button', { name: 'Filtrar por categoria' })
  await expect(trigger).toContainText('Categoria não encontrada (ID 999)')
  await trigger.click()
  await expect(page.getByRole('radio', { name: 'Categoria não encontrada (ID 999)' })).toBeChecked()
  await page.getByText('Todas as categorias', { exact: true }).last().click()
  await expect(page).not.toHaveURL(/categoryId=/)
})

test('reports an invalid categories response instead of showing fixed options', async ({ page }) => {
  await mockCatalogApi(page)
  await page.route('**/v1/categories', (route) =>
    route.fulfill({ json: [{ id: 3, name: '' }] }),
  )
  await page.goto('/')
  await page.getByRole('button', { name: 'Filtrar por categoria' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Não foi possível carregar as categorias.' }))
    .toBeVisible({ timeout: 15_000 })
  await expect(page.getByRole('radio', { name: 'Festivais' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Ver detalhes de Festival Aurora 2026' })).toBeVisible()
})

test('shows filtered events when the API omits addressCity', async ({ page }) => {
  await mockCatalogApi(page)
  await page.route('**/v1/events?**', async (route) => {
    const url = new URL(route.request().url())
    if (!url.searchParams.has('city')) {
      await route.fallback()
      return
    }
    await route.fulfill({
      json: {
        content: [{
          id: 'aurora',
          title: 'Festival Aurora 2026',
          coverImageUrl: null,
          startsAt: '2026-09-12T23:00:00Z',
          endsAt: '2026-09-13T05:00:00Z',
          venueName: 'Parque Villa-Lobos',
        }],
        page: { size: 12, number: 0, totalElements: 1, totalPages: 1 },
      },
    })
  })
  const catalogPage = new CatalogHomePageObject(page)
  await catalogPage.goto()
  await catalogPage.filterByCity('São Paulo')
  await expect(page.getByRole('link', { name: 'Ver detalhes de Festival Aurora 2026' }))
    .toContainText('Parque Villa-Lobos')
  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.getByRole('button', { name: 'Filtrar por cidade' }).click()
  await expect(page.getByRole('radio', { name: 'São Paulo' })).toBeChecked()
  await page.getByText('Todas as cidades', { exact: true }).last().click()
  await expect(page).not.toHaveURL(/city=/)
})

test('derives city options from the current page and keeps a selected city', async ({ page }) => {
  await mockCatalogApi(page)
  await page.route('**/v1/events?**', async (route) => {
    const url = new URL(route.request().url())
    const city = url.searchParams.get('city')
    const pageNumber = Number(url.searchParams.get('page') ?? '0')
    const firstEvent = eventsFixture.content[0]
    if (!firstEvent) throw new Error('O evento de teste não foi encontrado.')
    const cities = city ? [null] : pageNumber === 1
      ? ['Belo Horizonte']
      : [' São Paulo ', 'são paulo', 'Curitiba', '', null]
    await route.fulfill({
      json: {
        content: cities.map((addressCity, index) => ({
          ...firstEvent,
          id: `event-${index}`,
          addressCity,
        })),
        page: { size: 12, number: pageNumber, totalElements: 5, totalPages: 2 },
      },
    })
  })
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Ver detalhes de Festival Aurora 2026' }).first()).toBeVisible()
  const cityButton = page.getByRole('button', { name: 'Filtrar por cidade' })
  await cityButton.click()
  let options = page.getByRole('radiogroup', { name: 'Filtrar por cidade' })
  await expect(options.getByRole('radio')).toHaveCount(3)
  await expect(options.getByText('Curitiba', { exact: true })).toBeVisible()
  await expect(options.getByText('São Paulo', { exact: true })).toBeVisible()
  await expect(options.getByText('Rio de Janeiro', { exact: true })).toHaveCount(0)
  await options.getByText('Curitiba', { exact: true }).click()
  await expect(page).toHaveURL(/city=Curitiba/)
  await expect(page.getByRole('link', { name: 'Ver detalhes de Festival Aurora 2026' })).toHaveCount(1)
  await cityButton.click()
  options = page.getByRole('radiogroup', { name: 'Filtrar por cidade' })
  await expect(options.getByRole('radio', { name: 'Curitiba' })).toBeChecked()
  await options.getByText('Todas as cidades', { exact: true }).click()
  await expect(page.getByRole('link', { name: 'Ver detalhes de Festival Aurora 2026' })).toHaveCount(5)
  await page.getByRole('button', { name: 'Ver todos os próximos eventos' }).click()
  await expect(page).toHaveURL(/page=1/)
  await expect(page.getByRole('link', { name: 'Ver detalhes de Festival Aurora 2026' })).toHaveCount(1)
  await cityButton.click()
  await expect(page.getByRole('radio', { name: 'Belo Horizonte' })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'Curitiba' })).toHaveCount(0)
})

test('shows featured banner content and opens the event', async ({ page }) => {
  // Arrange
  await mockCatalogApi(page)
  const catalogPage = new CatalogHomePageObject(page)
  const detailsPage = new EventDetailsPageObject(page)

  // Act
  await catalogPage.goto()
  const featuredBanner = page.getByRole('link', {
    name: 'Ver evento: Festival Aurora 2026',
  })

  // Assert
  await expect(featuredBanner).toBeVisible()
  await expect(featuredBanner.getByText('DESTAQUE')).toBeVisible()
  await expect(featuredBanner.getByText('Garantir Ingresso')).toBeVisible()
  await expect(
    featuredBanner.getByText('12 SET • 20:00 • São Paulo'),
  ).toBeVisible()

  // Act
  await catalogPage.openFeaturedEvent('Festival Aurora 2026')

  // Assert
  await detailsPage.expectEventTitle('Festival Aurora 2026')
})

test('shows upcoming sales consistently on the banner and event details', async ({ page }) => {
  await mockCatalogApi(page)
  await page.route('**/v1/events/banners', async (route) => {
    await route.fulfill({
      json: [{ ...bannersFixture[0], badge: 'ÚLTIMOS INGRESSOS', sales_status: 'COMING_SOON' }],
    })
  })
  await page.route('**/v1/events/aurora', async (route) => {
    await route.fulfill({ json: { ...eventDetailsFixture, salesStatus: 'COMING_SOON' } })
  })
  await new CatalogHomePageObject(page).goto()

  const banner = page.getByRole('link', { name: 'Ver evento: Festival Aurora 2026' })
  await expect(banner.getByText('VENDAS EM BREVE')).toBeVisible()
  await expect(banner.getByText('ÚLTIMOS INGRESSOS')).toHaveCount(0)
  await expect(banner.getByText('Ver detalhes')).toBeVisible()
  await banner.click()
  await expect(page.getByRole('heading', { name: 'Vendas em breve' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Vendas em breve' })).toBeDisabled()
})

for (const viewport of [
  { width: 1280, height: 900, bannerHeight: 370, spacing: 24 },
  { width: 390, height: 844, bannerHeight: 154, spacing: 16 },
]) {
  test(`keeps the featured banner and filters spaced at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await mockCatalogApi(page)
    await new CatalogHomePageObject(page).goto()

    const banner = page.getByRole('region', { name: 'Eventos em destaque' })
    const filters = page.locator('.event-filters')
    await expect(banner).toBeVisible()
    const bannerBox = await banner.boundingBox()
    const filtersBox = await filters.boundingBox()
    if (!bannerBox || !filtersBox) {
      throw new Error('O banner ou os filtros não foram renderizados.')
    }

    expect(bannerBox.height).toBeGreaterThanOrEqual(viewport.bannerHeight)
    expect(filtersBox.y - (bannerBox.y + bannerBox.height)).toBeGreaterThanOrEqual(
      viewport.spacing,
    )
    await expect(banner.locator('img')).toHaveCSS('object-fit', 'cover')
  })
}

test('loads the next catalog page from the URL', async ({ page }) => {
  // Arrange
  await mockCatalogApi(page)
  const catalogPage = new CatalogHomePageObject(page)

  // Act
  await catalogPage.goto()
  await expect(
    page.getByRole('button', { name: 'Ver todos os próximos eventos' }),
  ).toBeVisible()
  await catalogPage.loadNextPage()

  // Assert
  await expect(
    page.getByRole('button', { name: 'Ver todos os próximos eventos' }),
  ).toHaveCount(0)
})

test('redirects detail-page searches to the catalog', async ({ page }) => {
  // Arrange
  await mockCatalogApi(page)
  const catalogPage = new CatalogHomePageObject(page)
  const detailsPage = new EventDetailsPageObject(page)

  // Act
  await detailsPage.goto('aurora')
  await detailsPage.expectEventTitle('Festival Aurora 2026')
  await catalogPage.searchFor('aurora')

  // Assert
  await expect(page).toHaveURL(/\/\?q=aurora$/)
})

test('navigates to event details with policies and both ticket prices', async ({
  page,
}) => {
  // Arrange
  await mockCatalogApi(page)
  const catalogPage = new CatalogHomePageObject(page)
  const detailsPage = new EventDetailsPageObject(page)
  await catalogPage.goto()

  // Act
  await catalogPage.openEvent('Festival Aurora 2026')

  // Assert
  await detailsPage.expectEventTitle('Festival Aurora 2026')
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible()
  await expect(
    page.getByText('Classificação indicativa: 16 anos'),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Regras de Meia-Entrada e Acesso' }),
  ).toBeVisible()
  await detailsPage.expectPrice('R$ 299,80')
  await detailsPage.expectPrice('R$ 149,90')
})

test('hides optional sections and the half-price row when the data is absent', async ({
  page,
}) => {
  // Arrange
  await mockCatalogApi(page)
  const detailsPage = new EventDetailsPageObject(page)

  // Act
  await detailsPage.goto('no-options')
  await detailsPage.expectEventTitle('Evento sem políticas opcionais')

  // Assert
  await expect(
    page.getByRole('heading', { name: 'Classificação Indicativa' }),
  ).toHaveCount(0)
  await expect(
    page.getByRole('heading', { name: 'Descrição do Evento' }),
  ).toHaveCount(0)
  await expect(page.getByText('Ingresso Meia-Entrada')).toHaveCount(0)
  await detailsPage.expectPrice('R$ 299,80')
})

test('shows the event-not-found state for a missing event', async ({ page }) => {
  // Arrange
  await mockCatalogApi(page)
  const detailsPage = new EventDetailsPageObject(page)

  // Act
  await detailsPage.goto('missing')

  // Assert
  await detailsPage.expectNotFound()
  await expect(
    page.getByRole('link', { name: 'Voltar para a vitrine' }),
  ).toBeVisible()
})

for (const width of [320, 390, 767]) {
  test(`shows a larger event cover on mobile at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await mockCatalogApi(page)
    await new EventDetailsPageObject(page).goto('aurora')

    const cover = page.locator('.event-cover')
    const image = cover.getByRole('img', { name: 'Festival Aurora 2026' })
    await expect(image).toBeVisible()
    const box = await cover.boundingBox()
    if (!box) {
      throw new Error('A capa do evento não foi renderizada.')
    }

    expect(box.x).toBe(8)
    expect(box.width).toBe(width - 16)
    expect(box.height).toBeCloseTo((width - 16) * 9 / 16, 0)
    await expect(cover).toHaveCSS('border-radius', '16px')
    await expect(image).toHaveCSS('object-fit', 'cover')
    await expect(page.getByRole('heading', { name: 'Festival Aurora 2026' })).toBeVisible()
  })
}

for (const viewport of [
  { width: 390, height: 844, expectedCoverHeight: (390 - 16) * 9 / 16 },
  { width: 1280, height: 900, expectedCoverHeight: 1280 * 0.31 },
]) {
  test(`matches the cover loading placeholder to the final image at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await mockCatalogApi(page)
    let releaseRequest: () => void = () => {}
    const requestGate = new Promise<void>((resolve) => {
      releaseRequest = resolve
    })
    await page.route('**/v1/events/aurora', async (route) => {
      await requestGate
      await route.fallback()
    })
    await new EventDetailsPageObject(page).goto('aurora')

    const skeleton = page.locator('.event-details-skeleton__cover')
    await expect(skeleton).toBeVisible()
    const skeletonBox = await skeleton.boundingBox()
    releaseRequest()
    const cover = page.locator('.event-cover')
    await expect(cover).toBeVisible()
    const coverBox = await cover.boundingBox()
    if (!skeletonBox || !coverBox) {
      throw new Error('A capa ou seu placeholder não foram renderizados.')
    }
    expect(skeletonBox.x).toBe(coverBox.x)
    expect(skeletonBox.width).toBe(coverBox.width)
    expect(skeletonBox.height).toBeCloseTo(coverBox.height, 0)
    expect(coverBox.height).toBeCloseTo(viewport.expectedCoverHeight, 0)
  })
}

test('uses the mobile catalog and details headers with working back navigation', async ({
  page,
}) => {
  // Arrange
  await mockCatalogApi(page)
  await page.setViewportSize({ width: 390, height: 844 })
  const catalogPage = new CatalogHomePageObject(page)

  // Act
  await catalogPage.goto()
  await expect(catalogPage.searchInput).toBeVisible()
  await catalogPage.expectGridColumns(2)
  const firstCard = page.getByRole('link', {
    name: 'Ver detalhes de Festival Aurora 2026',
  })
  const secondCard = page.getByRole('link', {
    name: 'Ver detalhes de Marina Sena — Vício Inerente',
  })
  const firstCardPosition = await firstCard.boundingBox()
  const secondCardPosition = await secondCard.boundingBox()

  // Assert
  if (!firstCardPosition || !secondCardPosition) {
    throw new Error('Os cards da vitrine mobile não foram renderizados.')
  }
  expect(secondCardPosition.x).toBeGreaterThan(firstCardPosition.x)
  expect(secondCardPosition.y).toBeCloseTo(firstCardPosition.y, 0)

  // Act
  await catalogPage.openEvent('Festival Aurora 2026')

  // Assert
  await expect(
    page
      .getByRole('banner', { name: 'Navegação de detalhes' })
      .getByText('Detalhes do Evento', { exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Voltar' }).click()
  await expect(page).toHaveURL(/\/$/)
})

test('falls back to the catalog when the mobile details page has no internal history', async ({
  page,
}) => {
  // Arrange
  await mockCatalogApi(page)
  await page.setViewportSize({ width: 390, height: 844 })
  const detailsPage = new EventDetailsPageObject(page)

  // Act
  await detailsPage.goto('aurora')
  await page.getByRole('button', { name: 'Voltar' }).click()

  // Assert
  await expect(page).toHaveURL(/\/$/)
  await expect(
    page.getByRole('heading', { name: 'Eventos mais próximos' }),
  ).toBeVisible()
})
