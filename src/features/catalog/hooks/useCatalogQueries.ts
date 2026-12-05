import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/apiError'
import {
  fetchEventBanners,
  fetchEventCategories,
  fetchEventDetails,
  fetchEventsCatalog,
} from '../api/catalog.api'
import {
  mapEventBanner,
  mapEventDetails,
  mapEventsCatalogPage,
} from '../mappers/catalog.mappers'
import type { EventCatalogFilters } from '../models/catalog.models'

export function useEventCategories() {
  return useQuery({
    queryKey: ['catalog', 'categories'],
    queryFn: ({ signal }) => fetchEventCategories(signal),
    staleTime: 300_000,
    retry: 1,
  })
}

export function useEventBanners() {
  return useQuery({
    queryKey: ['catalog', 'banners'],
    queryFn: async ({ signal }) =>
      (await fetchEventBanners(signal)).map(mapEventBanner),
    staleTime: 60_000,
  })
}

export function useEventsCatalog(filters: EventCatalogFilters) {
  return useQuery({
    queryKey: ['catalog', 'events', filters],
    queryFn: async ({ signal }) =>
      mapEventsCatalogPage(await fetchEventsCatalog(filters, signal)),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}

export function useEventDetails(eventId: string) {
  return useQuery({
    queryKey: ['catalog', 'event-details', eventId],
    queryFn: async ({ signal }) =>
      mapEventDetails(await fetchEventDetails(eventId, signal)),
    enabled: eventId.trim().length > 0,
    staleTime: 10_000,
    refetchOnWindowFocus: true,
    retry: (failureCount, error) => {
      if (
        error instanceof ApiError &&
        (error.status === 400 || error.status === 404)
      ) {
        return false
      }

      return failureCount < 2
    },
  })
}
