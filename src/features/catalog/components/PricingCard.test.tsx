import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { EventBatch } from '../models/catalog.models'
import { PricingCard } from './PricingCard'

const eventBatch: EventBatch = {
  id: 'batch-1',
  name: 'Lote 1',
  fullPrice: 299.8,
  halfPrice: 149.9,
  availableQuantity: 120,
  startsAt: '2026-05-01T15:00:00Z',
  startsAtLabel: '01 MAI • 12:00',
  endsAt: '2026-08-01T14:59:59Z',
}

describe('PricingCard', () => {
  it('shows full-price and half-price tickets when on sale', () => {
    // Arrange
    const batch = eventBatch

    // Act
    render(
      <PricingCard
        salesStatus="ON_SALE"
        eventStatus="PUBLISHED"
        currentBatch={batch}
      />,
    )

    // Assert
    expect(screen.getByText(/R\$\s*299,80/)).toBeInTheDocument()
    expect(screen.getByText(/R\$\s*149,90/)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Garantir Ingresso' }),
    ).toBeEnabled()
  })

  it('hides the half-price row when halfPrice is null', () => {
    // Arrange
    const batch = { ...eventBatch, halfPrice: null }

    // Act
    render(
      <PricingCard
        salesStatus="ON_SALE"
        eventStatus="PUBLISHED"
        currentBatch={batch}
      />,
    )

    // Assert
    expect(screen.getByText('Ingresso Inteira')).toBeInTheDocument()
    expect(screen.queryByText('Ingresso Meia-Entrada')).not.toBeInTheDocument()
  })

  it('renders zero as a valid half-price value', () => {
    // Arrange
    const batch = { ...eventBatch, halfPrice: 0 }

    // Act
    render(
      <PricingCard
        salesStatus="ON_SALE"
        eventStatus="PUBLISHED"
        currentBatch={batch}
      />,
    )

    // Assert
    expect(screen.getByText('Ingresso Meia-Entrada')).toBeInTheDocument()
    expect(screen.getByText(/R\$\s*0,00/)).toBeInTheDocument()
  })

  it('shows a disabled CTA for upcoming sales', () => {
    // Arrange
    const batch = eventBatch

    // Act
    render(
      <PricingCard
        salesStatus="COMING_SOON"
        eventStatus="PUBLISHED"
        currentBatch={batch}
      />,
    )

    // Assert
    const button = screen.getByRole('button', { name: 'Vendas em breve' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByText(/Vendas iniciam em/)).toBeInTheDocument()
  })

  it('hides all prices and disables the CTA when unavailable', () => {
    // Arrange
    const batch = null

    // Act
    render(
      <PricingCard
        salesStatus="UNAVAILABLE"
        eventStatus="FINISHED"
        currentBatch={batch}
      />,
    )

    // Assert
    expect(
      screen.getByRole('heading', { name: 'Evento encerrado' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/R\$/)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Esgotado' })).toBeDisabled()
  })
})
