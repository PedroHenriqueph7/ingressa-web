import { Link } from 'react-router-dom'
import eventPlaceholder from '@/assets/figma/event-placeholder.png'
import mapPin from '@/assets/figma/map-pin.svg'
import mapPinMobile from '@/assets/figma/map-pin-mobile.svg'
import type { EventCard as EventCardModel } from '../models/catalog.models'
import { handleContentImageError } from '@/shared/utils/handleContentImageError'

interface EventCardProps {
  event: EventCardModel
}

export function EventCard({ event }: EventCardProps) {
  return (
    <Link
      className="event-card"
      to={`/events/${encodeURIComponent(event.id)}`}
      aria-label={`Ver detalhes de ${event.title}`}
    >
      <img
        className="event-card__image"
        src={event.imageUrl ?? eventPlaceholder}
        alt={event.title}
        onError={handleContentImageError}
      />
      <div className="event-card__content">
        <p className="event-card__date">{event.dateLabel}</p>
        <h3>{event.title}</h3>
        {event.venueLabel && (
          <p className="event-card__venue">
            <picture className="event-card__pin">
              <source media="(max-width: 767px)" srcSet={mapPinMobile} />
              <img
                src={mapPin}
                alt=""
                onError={(error) => {
                  error.currentTarget.hidden = true
                }}
              />
            </picture>
            <span>{event.venueLabel}</span>
          </p>
        )}
      </div>
    </Link>
  )
}
