import type {
  EventDetailsDto,
  EventCategoryDto,
  EventBannerDto,
  EventsCatalogPageDto,
} from '../../src/features/catalog/api/catalog.dtos'

export const categoriesFixture: EventCategoryDto[] = [
  { id: 3, name: 'Shows' },
  { id: 2, name: 'Stand-up' },
  { id: 1, name: 'Teatro' },
]

export const bannersFixture: EventBannerDto[] = [
  {
    event_id: 'aurora',
    badge: 'DESTAQUE',
    title: 'Festival Aurora 2026',
    banner_image_url: null,
    sales_status: 'ON_SALE',
  },
]

export const eventsFixture: EventsCatalogPageDto = {
  content: [
    {
      id: 'aurora',
      title: 'Festival Aurora 2026',
      coverImageUrl: null,
      startsAt: '2026-09-12T23:00:00Z',
      endsAt: '2026-09-13T05:00:00Z',
      addressCity: 'São Paulo',
      venueName: 'Parque Villa-Lobos',
    },
    {
      id: 'marina',
      title: 'Marina Sena — Vício Inerente',
      coverImageUrl: null,
      startsAt: '2026-09-19T21:30:00Z',
      endsAt: '2026-09-20T01:00:00Z',
      addressCity: 'São Paulo',
      venueName: 'Espaço Unimed',
    },
  ],
  page: {
    size: 12,
    number: 0,
    totalElements: 2,
    totalPages: 2,
  },
}

export const eventDetailsFixture: EventDetailsDto = {
  id: 'aurora',
  title: 'Festival Aurora 2026',
  description: 'Uma noite inesquecível no Parque Villa-Lobos.',
  status: 'PUBLISHED',
  salesStatus: 'ON_SALE',
  startsAt: '2026-09-12T23:00:00Z',
  endsAt: '2026-09-13T05:00:00Z',
  coverImageUrl: null,
  category: { id: 1, name: 'Festivais' },
  organizer: {
    name: 'Aurora Entretenimento S.A.',
    document: '45.123.890/0001-99',
    supportEmail: 'suporte@aurora.example',
  },
  location: {
    venueName: 'Parque Villa-Lobos',
    street: 'Av. Prof. Fonseca Rodrigues',
    number: '2001',
    neighborhood: 'Alto de Pinheiros',
    city: 'São Paulo',
    zipcode: '05461-010',
  },
  policies: {
    ageRating: '16 anos',
    ageRatingDetails: 'Menores apenas acompanhados dos responsáveis.',
    halfPriceRules: 'Apresente um documento comprobatório na entrada.',
    validationRules: 'O ingresso será validado na catraca.',
  },
  currentBatch: {
    id: 'batch-1',
    name: 'Lote 1',
    fullPrice: 299.8,
    halfPrice: 149.9,
    availableQuantity: 120,
    startsAt: '2026-05-01T15:00:00Z',
    endsAt: '2026-08-01T14:59:59Z',
  },
}

export const eventWithoutOptionalContentFixture: EventDetailsDto = {
  ...eventDetailsFixture,
  id: 'no-options',
  title: 'Evento sem políticas opcionais',
  description: null,
  organizer: null,
  location: {
    ...eventDetailsFixture.location,
    venueName: null,
  },
  policies: null,
  currentBatch: {
    ...eventDetailsFixture.currentBatch,
    halfPrice: null,
  },
}
