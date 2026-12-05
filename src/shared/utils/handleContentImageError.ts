import type { SyntheticEvent } from 'react'
import eventPlaceholder from '@/assets/figma/event-placeholder.png'

export function handleContentImageError(
  event: SyntheticEvent<HTMLImageElement>,
) {
  const image = event.currentTarget
  if (image.dataset.fallbackApplied === 'true') {
    return
  }

  image.dataset.fallbackApplied = 'true'
  image.src = eventPlaceholder
}
