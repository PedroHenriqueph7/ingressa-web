import type { Page } from '@playwright/test'
import {
  bannersFixture,
  categoriesFixture,
  eventDetailsFixture,
  eventWithoutOptionalContentFixture,
  eventsFixture,
} from './catalog'

export async function mockCatalogApi(page: Page) {
  await page.route('**/v1/categories', async (route) => {
    await route.fulfill({ json: categoriesFixture })
  })
  await page.route('**/v1/events**', async (route) => {
    const requestUrl = new URL(route.request().url())
    const requestPath = requestUrl.pathname

    if (requestPath.endsWith('/v1/events/banners')) {
      await route.fulfill({ json: bannersFixture })
      return
    }

    if (requestPath.endsWith('/v1/events')) {
      const pageNumber = Number(requestUrl.searchParams.get('page') ?? '0')
      await route.fulfill({
        json: {
          ...eventsFixture,
          page: {
            ...eventsFixture.page,
            number: pageNumber,
          },
        },
      })
      return
    }

    const eventId = requestPath.split('/').at(-1)
    if (eventId === 'aurora') {
      await route.fulfill({ json: eventDetailsFixture })
      return
    }

    if (eventId === 'no-options') {
      await route.fulfill({ json: eventWithoutOptionalContentFixture })
      return
    }

    await route.fulfill({
      status: 404,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Evento não encontrado.' }),
    })
  })
}
