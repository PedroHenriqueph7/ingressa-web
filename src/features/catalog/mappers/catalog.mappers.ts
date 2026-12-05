import type {
  EventBannerDto,
  EventCardDto,
  EventDetailsDto,
  EventsCatalogPageDto,
  EventPoliciesDto,
} from '../api/catalog.dtos'
import type {
  EventBanner,
  EventCard,
  EventDetails,
  EventPolicies,
  EventsCatalogPage,
} from '../models/catalog.models'
import { formatDocument, formatEventShortDate } from '@/shared/utils/formatters'

function optionalText(value: string | null | undefined): string | null {
  const trimmedValue = value?.trim()
  return trimmedValue ? trimmedValue : null
}

function mapPolicies(dto: EventPoliciesDto | null): EventPolicies | null {
  if (!dto) {
    return null
  }

  return {
    ageRating: optionalText(dto.ageRating),
    ageRatingDetails: optionalText(dto.ageRatingDetails),
    halfPriceRules: optionalText(dto.halfPriceRules),
    validationRules: optionalText(dto.validationRules),
  }
}

export function mapEventBanner(dto: EventBannerDto): EventBanner {
  const salesStatus = optionalText(dto.sales_status)
  const badge = optionalText(dto.badge)
  const isLastTicketsBadge =
    badge?.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase() ===
    'ULTIMOS INGRESSOS'

  return {
    eventId: dto.event_id,
    badge:
      salesStatus === 'COMING_SOON'
        ? 'VENDAS EM BREVE'
        : salesStatus === 'UNAVAILABLE'
          ? 'INGRESSOS INDISPONÍVEIS'
          : isLastTicketsBadge && salesStatus !== 'ON_SALE'
            ? null
            : badge,
    salesStatus,
    title: dto.title.trim(),
    imageUrl: optionalText(dto.banner_image_url),
    startsAt: dto.starts_at ?? dto.sales_starts_at ?? '',
    dateLabel: dto.starts_at
      ? formatEventShortDate(dto.starts_at)
      : '',
    city: dto.address_city?.trim() ?? '',
  }
}

export function mapEventCard(dto: EventCardDto): EventCard {
  const venueName = optionalText(dto.venueName)
  const city = optionalText(dto.addressCity) ?? ''

  return {
    id: dto.id,
    title: dto.title.trim(),
    imageUrl: optionalText(dto.coverImageUrl),
    startsAt: dto.startsAt,
    dateLabel: formatEventShortDate(dto.startsAt),
    city,
    venueName,
    venueLabel: venueName ?? city,
  }
}

export function mapEventsCatalogPage(
  dto: EventsCatalogPageDto,
): EventsCatalogPage {
  const { page } = dto

  return {
    events: dto.content.map(mapEventCard),
    pageNumber: page.number,
    pageSize: page.size,
    totalElements: page.totalElements,
    totalPages: page.totalPages,
    isLast: page.number >= page.totalPages - 1,
  }
}

export function mapEventDetails(dto: EventDetailsDto): EventDetails {
  const location = dto.location
  const venueName = optionalText(location?.venueName)
  const street = optionalText(location?.street)
  const number = optionalText(location?.number)
  const city = optionalText(location?.city)
  const address = [street, number].filter(Boolean).join(', ')
  const displayName =
    venueName ??
    [address, city].filter(Boolean).join(' - ') ??
    ''

  const policies = mapPolicies(dto.policies)
  const batch = dto.currentBatch

  return {
    id: dto.id,
    title: dto.title.trim(),
    description: optionalText(dto.description),
    status: dto.status,
    salesStatus: dto.salesStatus,
    startsAt: dto.startsAt,
    dateLabel: formatEventShortDate(dto.startsAt),
    endsAt: dto.endsAt,
    imageUrl: optionalText(dto.coverImageUrl),
    category: dto.category
      ? { id: dto.category.id, name: dto.category.name.trim() }
      : null,
    organizer: dto.organizer
      ? {
          name: optionalText(dto.organizer.name),
          document: optionalText(dto.organizer.document),
          formattedDocument: formatDocument(dto.organizer.document),
          supportEmail: optionalText(dto.organizer.supportEmail),
        }
      : null,
    location: location
      ? {
          venueName,
          city,
          displayName,
        }
      : null,
    policies,
    currentBatch: batch
      ? {
          id: batch.id,
          name: batch.name.trim(),
          fullPrice: batch.fullPrice,
          halfPrice: batch.halfPrice,
          availableQuantity: batch.availableQuantity,
          startsAt: batch.startsAt,
          startsAtLabel: formatEventShortDate(batch.startsAt),
          endsAt: batch.endsAt,
        }
      : null,
  }
}
