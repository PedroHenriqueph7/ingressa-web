import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/shared/api/apiError'
import type { EventDetailsDto } from '../api/catalog.dtos'
import { fetchEventDetails } from '../api/catalog.api'
import { EventDetailsPage } from './EventDetailsPage'

vi.mock('../api/catalog.api', () => ({
  fetchEventBanners: vi.fn(),
  fetchEventDetails: vi.fn(),
  fetchEventsCatalog: vi.fn(),
}))

const eventWithoutOptionalContent: EventDetailsDto = {
  id: 'event-1',
  title: 'Festival Aurora',
  description: null,
  status: 'PUBLISHED',
  salesStatus: 'UNAVAILABLE',
  startsAt: '2026-09-12T23:00:00Z',
  endsAt: '2026-09-13T05:00:00Z',
  coverImageUrl: null,
  category: null,
  organizer: null,
  location: null,
  policies: null,
  currentBatch: null,
}

function renderEventDetailsPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/events/event-1']}>
        <Routes>
          <Route path="/events/:eventId" element={<EventDetailsPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('EventDetailsPage', () => {
  beforeEach(() => {
    vi.mocked(fetchEventDetails).mockReset()
  })

  it('hides optional policy sections when the API returns null policies', async () => {
    // Arrange
    vi.mocked(fetchEventDetails).mockResolvedValue(eventWithoutOptionalContent)

    // Act
    renderEventDetailsPage()
    await screen.findByRole('heading', { name: 'Festival Aurora' })

    // Assert
    expect(
      screen.queryByRole('heading', { name: 'Regras de Meia-Entrada e Acesso' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Classificação Indicativa' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Informações do Promotor' }),
    ).not.toBeInTheDocument()
  })

  it('shows the event-not-found state for a 404 response', async () => {
    // Arrange
    vi.mocked(fetchEventDetails).mockRejectedValue(
      new ApiError('Evento não encontrado.', 404),
    )

    // Act
    renderEventDetailsPage()

    // Assert
    expect(
      await screen.findByRole('heading', {
        name: 'Este evento não está disponível',
      }),
    ).toBeInTheDocument()
  })
})
