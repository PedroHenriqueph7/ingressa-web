interface EventCardSkeletonProps {
  count?: number
}

export function EventCardSkeleton({ count = 8 }: EventCardSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <div
          className="event-card-skeleton"
          key={`event-card-skeleton-${index}`}
          aria-hidden="true"
        >
          <div className="event-card-skeleton__image" />
          <div className="event-card-skeleton__content">
            <span />
            <span />
            <span />
          </div>
        </div>
      ))}
    </>
  )
}
