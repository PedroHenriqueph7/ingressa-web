export interface EventBanner {
  eventId: string
  badge: string | null
  salesStatus: string | null
  title: string
  imageUrl: string | null
  startsAt: string
  dateLabel: string
  city: string
}

export interface EventCard {
  id: string
  title: string
  imageUrl: string | null
  startsAt: string
  dateLabel: string
  city: string
  venueName: string | null
  venueLabel: string
}

export interface EventsCatalogPage {
  events: EventCard[]
  pageNumber: number
  pageSize: number
  totalElements: number
  totalPages: number
  isLast: boolean
}

export interface EventPolicies {
  ageRating: string | null
  ageRatingDetails: string | null
  halfPriceRules: string | null
  validationRules: string | null
}

export interface EventBatch {
  id: string
  name: string
  fullPrice: number
  halfPrice: number | null
  availableQuantity: number
  startsAt: string
  startsAtLabel: string
  endsAt: string
}

export interface EventDetails {
  id: string
  title: string
  description: string | null
  status: string
  salesStatus: string
  startsAt: string
  dateLabel: string
  endsAt: string
  imageUrl: string | null
  category: { id: number; name: string } | null
  organizer: {
    name: string | null
    document: string | null
    formattedDocument: string
    supportEmail: string | null
  } | null
  location: {
    venueName: string | null
    city: string | null
    displayName: string
  } | null
  policies: EventPolicies | null
  currentBatch: EventBatch | null
}

export interface EventCatalogFilters {
  city?: string
  categoryId?: number
  q?: string
  page: number
}
