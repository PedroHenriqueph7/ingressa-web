import { Link, useParams } from 'react-router-dom'
import { ApiError } from '@/shared/api/apiError'
import { EventHeroHeader } from '../components/EventHeroHeader'
import { EventNotFoundState } from '../components/EventNotFoundState'
import { PoliciesSection } from '../components/PoliciesSection'
import { PricingCard } from '../components/PricingCard'
import { useEventDetails } from '../hooks/useCatalogQueries'

function EventDetailsLoading() {
  return (
    <div className="event-details event-details--loading" aria-busy="true">
      <div className="event-details-skeleton__cover" />
      <div className="event-details-skeleton__title" />
      <div className="event-details-skeleton__body" />
    </div>
  )
}

export function EventDetailsPage() {
  const { eventId } = useParams()
  const eventQuery = useEventDetails(eventId ?? '')

  if (!eventId) {
    return <EventNotFoundState />
  }

  if (eventQuery.isPending) {
    return <EventDetailsLoading />
  }

  if (eventQuery.isError) {
    if (
      eventQuery.error instanceof ApiError &&
      eventQuery.error.status === 404
    ) {
      return <EventNotFoundState />
    }

    return (
      <section className="event-details-error" role="alert">
        <h1>Não foi possível carregar o evento</h1>
        <p>{eventQuery.error.message}</p>
        <button
          className="button-primary"
          type="button"
          onClick={() => void eventQuery.refetch()}
          disabled={eventQuery.isFetching}
        >
          Tentar novamente
        </button>
      </section>
    )
  }

  const event = eventQuery.data
  if (!event) {
    return <EventDetailsLoading />
  }

  return (
    <div className="event-details">
      <nav className="event-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Início</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">Detalhes do Evento</span>
      </nav>
      <EventHeroHeader event={event} />
      <div className="event-details__content">
        <PoliciesSection event={event} />
        <PricingCard
          salesStatus={event.salesStatus}
          eventStatus={event.status}
          currentBatch={event.currentBatch}
        />
      </div>
    </div>
  )
}
