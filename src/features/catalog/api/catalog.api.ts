import httpClient from '@/shared/api/httpClient'
import type {
  EventBannerDto,
  EventCategoryDto,
  EventDetailsDto,
  EventsCatalogPageDto,
} from './catalog.dtos'
import type { EventCatalogFilters } from '../models/catalog.models'

export async function fetchEventCategories(
  signal?: AbortSignal,
): Promise<EventCategoryDto[]> {
  const response = await httpClient.get<unknown>('/api/v1/categories', { signal })
  if (!Array.isArray(response.data)) {
    throw new Error('Resposta de categorias inválida.')
  }

  const categories: EventCategoryDto[] = []
  const ids = new Set<number>()
  for (const item of response.data) {
    if (
      typeof item !== 'object' ||
      item === null ||
      !('id' in item) ||
      typeof item.id !== 'number' ||
      !Number.isSafeInteger(item.id) ||
      item.id <= 0 ||
      !('name' in item) ||
      typeof item.name !== 'string' ||
      !item.name.trim() ||
      ids.has(item.id)
    ) {
      throw new Error('Resposta de categorias inválida.')
    }
    ids.add(item.id)
    categories.push({ id: item.id, name: item.name.trim() })
  }
  return categories
}

export async function fetchEventBanners(
  signal?: AbortSignal,
): Promise<EventBannerDto[]> {
  const response = await httpClient.get<EventBannerDto[]>(
    '/api/v1/events/banners',
    {
      signal,
    },
  )
  return response.data
}

export async function fetchEventsCatalog(
  filters: EventCatalogFilters,
  signal?: AbortSignal,
): Promise<EventsCatalogPageDto> {
  const response = await httpClient.get<EventsCatalogPageDto>(
    '/api/v1/events',
    {
      params: {
        city: filters.city,
        categoryId: filters.categoryId,
        q: filters.q,
        page: filters.page,
      },
      signal,
    },
  )
  return response.data
}

export async function fetchEventDetails(
  eventId: string,
  signal?: AbortSignal,
): Promise<EventDetailsDto> {
  const response = await httpClient.get<EventDetailsDto>(
    `/api/v1/events/${encodeURIComponent(eventId)}`,
    { signal },
  )
  return response.data
}
