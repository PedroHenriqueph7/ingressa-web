export interface EventBannerDto {
  event_id: string
  badge: string | null
  title: string
  banner_image_url: string | null
  sales_status?: string
  sales_starts_at?: string | null
  starts_at?: string | null
  address_city?: string | null
}

export interface EventCardDto {
  id: string
  title: string
  coverImageUrl: string | null
  startsAt: string
  endsAt: string
  addressCity?: string | null
  venueName: string | null
}

export interface EventsCatalogPageDto {
  content: EventCardDto[]
  page: {
    size: number
    number: number
    totalElements: number
    totalPages: number
  }
}

export interface EventCategoryDto {
  id: number
  name: string
}

export interface EventOrganizerDto {
  name: string | null
  document: string | null
  supportEmail: string | null
}

export interface EventLocationDto {
  venueName: string | null
  street: string | null
  number: string | null
  neighborhood: string | null
  city: string | null
  zipcode: string | null
}

export interface EventPoliciesDto {
  ageRating: string | null
  ageRatingDetails: string | null
  halfPriceRules: string | null
  validationRules: string | null
}

export interface EventBatchDto {
  id: string
  name: string
  fullPrice: number
  halfPrice: number | null
  availableQuantity: number
  startsAt: string
  endsAt: string
}

export interface EventDetailsDto {
  id: string
  title: string
  description: string | null
  status: string
  salesStatus: string
  startsAt: string
  endsAt: string
  coverImageUrl: string | null
  category: EventCategoryDto | null
  organizer: EventOrganizerDto | null
  location: EventLocationDto | null
  policies: EventPoliciesDto | null
  currentBatch: EventBatchDto | null
}
