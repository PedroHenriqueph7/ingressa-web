import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EventCard } from '../components/EventCard'
import { EventCardSkeleton } from '../components/EventCardSkeleton'
import { EmptyEventsState } from '../components/EmptyEventsState'
import { EventFiltersBar } from '../components/EventFiltersBar'
import { HeroBannerCarousel } from '../components/HeroBannerCarousel'
import {
  useEventBanners,
  useEventsCatalog,
} from '../hooks/useCatalogQueries'

export function CatalogHomePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => {
    const city = searchParams.get('city')?.trim()
    const categoryValue = searchParams.get('categoryId')
    const categoryId = categoryValue ? Number(categoryValue) : undefined
    const query = searchParams.get('q')?.trim()
    const requestedPage = Number(searchParams.get('page') ?? '0')

    return {
      city: city || undefined,
      categoryId:
        categoryId !== undefined && Number.isSafeInteger(categoryId)
          ? categoryId
          : undefined,
      q: query || undefined,
      page:
        Number.isSafeInteger(requestedPage) && requestedPage >= 0
          ? requestedPage
          : 0,
    }
  }, [searchParams])
  const bannersQuery = useEventBanners()
  const eventsQuery = useEventsCatalog(filters)

  function loadNextPage() {
    setSearchParams(
      (previousParams) => {
        const nextParams = new URLSearchParams(previousParams)
        nextParams.set('page', String((eventsQuery.data?.pageNumber ?? 0) + 1))
        return nextParams
      },
      { replace: false },
    )
  }

  const events = eventsQuery.data?.events ?? []
  const selectedCity = filters.city
  const banners = (bannersQuery.data ?? []).map((banner) => {
    const matchingEvent = events.find((event) => event.id === banner.eventId)
    if (!matchingEvent || banner.dateLabel || banner.city) {
      return banner
    }

    return {
      ...banner,
      dateLabel: matchingEvent.dateLabel,
      city: matchingEvent.city,
    }
  })

  return (
    <div className="catalog-page">
      {banners.length > 0 && <HeroBannerCarousel banners={banners} />}
      {bannersQuery.isError && (
        <p className="catalog-inline-error" role="alert">
          Não foi possível carregar os eventos em destaque.
        </p>
      )}

      <EventFiltersBar cities={events.map((event) => event.city)} />

      <section className="events-section" id="eventos-proximos">
        <div className="events-section__heading">
          <div>
            <h1>Eventos mais próximos</h1>
            <p>
              Encontre sua próxima experiência
              {selectedCity ? ` em ${selectedCity}` : ''}.
            </p>
          </div>
          {eventsQuery.data && !eventsQuery.data.isLast && (
            <button
              className="events-section__more"
              type="button"
              onClick={loadNextPage}
              disabled={eventsQuery.isFetching}
              aria-disabled={eventsQuery.isFetching}
              aria-label="Ver todos os próximos eventos"
            >
              Ver todos →
            </button>
          )}
        </div>

        {eventsQuery.isError ? (
          <div className="catalog-error" role="alert">
            <p>{eventsQuery.error.message}</p>
            <button
              className="button-primary"
              type="button"
              onClick={() => void eventsQuery.refetch()}
              disabled={eventsQuery.isFetching}
            >
              Tentar novamente
            </button>
          </div>
        ) : eventsQuery.isPending ? (
          <div
            className="event-grid"
            role="region"
            aria-label="Lista de eventos"
            aria-busy="true"
          >
            <EventCardSkeleton />
          </div>
        ) : events.length === 0 ? (
          <EmptyEventsState />
        ) : (
          <div
            className="event-grid"
            role="region"
            aria-label="Lista de eventos"
          >
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
