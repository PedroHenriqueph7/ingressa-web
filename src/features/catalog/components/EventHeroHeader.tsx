import mapPin from '@/assets/figma/map-pin.svg'
import mapPinMobile from '@/assets/figma/map-pin-mobile.svg'
import eventPlaceholder from '@/assets/figma/event-placeholder.png'
import type { EventDetails } from '../models/catalog.models'
import { handleContentImageError } from '@/shared/utils/handleContentImageError'

interface EventHeroHeaderProps {
  event: EventDetails
}

export function EventHeroHeader({ event }: EventHeroHeaderProps) {
  const ageRating = event.policies?.ageRating
  const venueLabel = event.location?.displayName

  return (
    <>
      <div className="event-cover">
        <img
          src={event.imageUrl ?? eventPlaceholder}
          alt={event.title}
          onError={handleContentImageError}
        />
      </div>
      <section className="event-summary" aria-label="Resumo do evento">
        <div className="event-summary__main">
          <h1>{event.title}</h1>
          <div className="event-summary__meta">
            {event.dateLabel && <span>{event.dateLabel}</span>}
            {venueLabel && (
              <span className="event-summary__venue">
                <picture className="event-summary__pin">
                  <source media="(max-width: 767px)" srcSet={mapPinMobile} />
                  <img
                    src={mapPin}
                    alt=""
                    onError={(error) => {
                      error.currentTarget.hidden = true
                    }}
                  />
                </picture>
                {venueLabel}
              </span>
            )}
          </div>
        </div>
        {ageRating && (
          <span className="event-summary__rating">
            Classificação indicativa: {ageRating}
          </span>
        )}
      </section>
    </>
  )
}
