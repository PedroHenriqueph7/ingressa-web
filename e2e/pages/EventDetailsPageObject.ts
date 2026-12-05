import { expect, type Page } from '@playwright/test'

export class EventDetailsPageObject {
  constructor(private readonly page: Page) {}

  async goto(eventId: string) {
    await this.page.goto(`/events/${eventId}`)
  }

  async expectEventTitle(title: string) {
    await expect(
      this.page.getByRole('heading', { name: title, level: 1 }),
    ).toBeVisible()
  }

  async expectPrice(price: string) {
    await expect(this.page.getByText(price)).toBeVisible()
  }

  async expectNotFound() {
    await expect(
      this.page.getByRole('heading', {
        name: 'Este evento não está disponível',
      }),
    ).toBeVisible()
  }
}
