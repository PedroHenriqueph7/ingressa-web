import { describe, expect, it } from 'vitest'
import type {
  EventBannerDto,
  EventCardDto,
  EventDetailsDto,
} from '../api/catalog.dtos'
import {
  mapEventBanner,
  mapEventCard,
  mapEventDetails,
} from './catalog.mappers'

describe('catalog mappers', () => {
  it('maps the backend catalog DTO and uses city when venue name is null', () => {
    // Arrange
    const dto: EventCardDto = {
      id: 'event-1',
      title: 'Festival Aurora',
      coverImageUrl: null,
      startsAt: '2026-09-12T23:00:00Z',
      endsAt: '2026-09-13T05:00:00Z',
      addressCity: 'São Paulo',
      venueName: null,
    }

    // Act
    const event = mapEventCard(dto)

    // Assert
    expect(event.venueLabel).toBe('São Paulo')
  })

  it('handles a missing or null city in filtered catalog results', () => {
    const dto: EventCardDto = {
      id: 'event-1',
      title: 'Festival Aurora',
      coverImageUrl: null,
      startsAt: '2026-09-12T23:00:00Z',
      endsAt: '2026-09-13T05:00:00Z',
      venueName: 'Parque Villa-Lobos',
    }
    expect(mapEventCard(dto).venueLabel).toBe('Parque Villa-Lobos')
    expect(mapEventCard({ ...dto, addressCity: null, venueName: null }).venueLabel).toBe('')
  })

  it('hides an empty banner badge', () => {
    // Arrange
    const dto: EventBannerDto = {
      event_id: 'event-1',
      badge: '   ',
      title: 'Festival Aurora',
      banner_image_url: null,
      starts_at: '2026-09-12T23:00:00Z',
      address_city: 'São Paulo',
    }

    // Act
    const banner = mapEventBanner(dto)

    // Assert
    expect(banner.badge).toBeNull()
  })

  it('accepts banners without date and city fields', () => {
    // Arrange
    const dto: EventBannerDto = {
      event_id: 'event-1',
      badge: null,
      title: 'Festival Aurora',
      banner_image_url: null,
      sales_status: 'COMING_SOON',
      sales_starts_at: '2026-12-02T23:00:00Z',
    }

    // Act
    const banner = mapEventBanner(dto)

    // Assert
    expect(banner.dateLabel).toBe('')
    expect(banner.city).toBe('')
  })

  it.each([
    ['COMING_SOON', 'ÚLTIMOS INGRESSOS', 'VENDAS EM BREVE'],
    ['COMING_SOON', null, 'VENDAS EM BREVE'],
    ['UNAVAILABLE', 'ÚLTIMOS INGRESSOS', 'INGRESSOS INDISPONÍVEIS'],
    ['ON_SALE', 'ÚLTIMOS INGRESSOS', 'ÚLTIMOS INGRESSOS'],
    [undefined, 'últimos ingressos', null],
    ['OTHER', 'ULTIMOS INGRESSOS', null],
    [undefined, 'DESTAQUE', 'DESTAQUE'],
  ])('maps banner sales status %s and badge %s', (salesStatus, badge, expected) => {
    const banner = mapEventBanner({
      event_id: 'event-1',
      title: 'Festival Aurora',
      badge,
      banner_image_url: null,
      sales_status: salesStatus,
    })

    expect(banner.badge).toBe(expected)
    expect(banner.salesStatus).toBe(salesStatus ?? null)
  })

  it('preserves null policies and current batch', () => {
    // Arrange
    const dto: EventDetailsDto = {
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

    // Act
    const event = mapEventDetails(dto)

    // Assert
    expect(event.policies).toBeNull()
    expect(event.currentBatch).toBeNull()
  })

  it('keeps zero as a valid half-price value', () => {
    // Arrange
    const dto: EventDetailsDto = {
      id: 'event-1',
      title: 'Festival Aurora',
      description: null,
      status: 'PUBLISHED',
      salesStatus: 'ON_SALE',
      startsAt: '2026-09-12T23:00:00Z',
      endsAt: '2026-09-13T05:00:00Z',
      coverImageUrl: null,
      category: null,
      organizer: null,
      location: null,
      policies: null,
      currentBatch: {
        id: 'batch-1',
        name: 'Lote 1',
        fullPrice: 299.8,
        halfPrice: 0,
        availableQuantity: 10,
        startsAt: '2026-05-01T15:00:00Z',
        endsAt: '2026-08-01T14:59:59Z',
      },
    }

    // Act
    const event = mapEventDetails(dto)

    // Assert
    expect(event.currentBatch?.halfPrice).toBe(0)
  })
})
