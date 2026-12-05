import { expect, type Page } from '@playwright/test'

export class CatalogHomePageObject {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/')
  }

  get searchInput() {
    return this.page.getByRole('searchbox', {
      name: 'Busque por artistas, eventos ou locais',
    })
  }

  get cityFilter() {
    return this.page.getByRole('button', { name: 'Filtrar por cidade' })
  }

  get categoryFilter() {
    return this.page.getByRole('button', { name: 'Filtrar por categoria' })
  }

  async filterByCity(city: string) {
    await this.cityFilter.click()
    await this.page.getByRole('radiogroup', { name: 'Filtrar por cidade' })
      .getByText(city, { exact: true }).click()
    await expect(this.page).toHaveURL(/city=/)
  }

  async filterByCategory(category: string) {
    await this.categoryFilter.click()
    await this.page.getByRole('radiogroup', { name: 'Filtrar por categoria' })
      .getByText(category, { exact: true }).click()
    await expect(this.page).toHaveURL(/categoryId=/)
  }

  async searchFor(query: string) {
    await this.searchInput.fill(query)
    await expect(this.page).toHaveURL(/q=/)
  }

  async loadNextPage() {
    await this.page
      .getByRole('button', { name: 'Ver todos os próximos eventos' })
      .click()
    await expect(this.page).toHaveURL(/page=1/)
  }

  async expectGridColumns(count: number) {
    const grid = this.page.getByRole('region', { name: 'Lista de eventos' })
    await expect(grid).toBeVisible()
    await expect
      .poll(() =>
        grid.evaluate(
          (element) =>
            getComputedStyle(element).gridTemplateColumns.split(' ').length,
        ),
      )
      .toBe(count)
  }

  async openEvent(title: string) {
    await this.page
      .getByRole('link', { name: `Ver detalhes de ${title}` })
      .click()
  }

  async openFeaturedEvent(title: string) {
    await this.page
      .getByRole('link', { name: `Ver evento: ${title}` })
      .click()
  }
}
