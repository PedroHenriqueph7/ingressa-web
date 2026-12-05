import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import eventBannerPlaceholder from '@/assets/figma/event-banner.png'
import type { EventBanner } from '../models/catalog.models'
import { handleContentImageError } from '@/shared/utils/handleContentImageError'

interface HeroBannerCarouselProps {
  banners: EventBanner[]
}

export function HeroBannerCarousel({ banners }: HeroBannerCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (isPaused || banners.length < 2) {
      return
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % banners.length)
    }, 5_000)

    return () => window.clearInterval(intervalId)
  }, [banners.length, isPaused])

  if (banners.length === 0) {
    return null
  }

  const currentIndex = activeIndex % banners.length
  const banner = banners[currentIndex] ?? banners[0]
  if (!banner) {
    return null
  }

  return (
    <section
      className="hero-banner"
      aria-label="Eventos em destaque"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <img
        className="hero-banner__image"
        src={banner.imageUrl ?? eventBannerPlaceholder}
        alt={banner.title}
        onError={handleContentImageError}
      />
      <div className="hero-banner__shade" />
      <Link
        className="hero-banner__content"
        to={`/events/${encodeURIComponent(banner.eventId)}`}
        aria-label={`Ver evento: ${banner.title}`}
      >
        {banner.badge && (
          <span className="hero-banner__badge">{banner.badge}</span>
        )}
        <h2>{banner.title}</h2>
        {(banner.dateLabel || banner.city) && (
          <p>
            {banner.dateLabel}
            {banner.dateLabel && banner.city ? ' • ' : ''}
            {banner.city}
          </p>
        )}
        <span className="button-primary hero-banner__action">
          {banner.salesStatus === 'ON_SALE' ? 'Garantir Ingresso' : 'Ver detalhes'}
        </span>
      </Link>
      {banners.length > 1 && (
        <div className="hero-banner__indicators" aria-label="Paginação do banner">
          {banners.map((item, index) => (
            <button
              key={item.eventId}
              type="button"
              className={
                index === currentIndex
                  ? 'hero-banner__indicator is-active'
                  : 'hero-banner__indicator'
              }
              aria-label={`Ir para banner ${index + 1} de ${banners.length}`}
              aria-current={index === currentIndex ? 'true' : undefined}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
      )}
    </section>
  )
}
