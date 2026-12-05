import { useEffect, useId, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import chevronDown from '@/assets/figma/chevron-down.svg'
import chevronDownMobile from '@/assets/figma/chevron-down-mobile.svg'
import { useEventCategories } from '../hooks/useCatalogQueries'

interface FilterDropdownProps {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
  status?: 'loading' | 'error'
  onRetry?: () => void
}

function FilterDropdown({ label, value, options, onChange, status, onRetry }: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listId = useId()
  const selectedLabel = options.find((option) => option.value === value)?.label ?? value

  useEffect(() => {
    if (!isOpen) return

    const container = containerRef.current
    const focusedOption =
      container?.querySelector<HTMLInputElement>('input:checked') ??
      container?.querySelector<HTMLInputElement>('input')
    focusedOption?.focus()
    function handleOutsideInteraction(event: Event) {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('pointerdown', handleOutsideInteraction)
    document.addEventListener('focusin', handleOutsideInteraction)
    return () => {
      document.removeEventListener('pointerdown', handleOutsideInteraction)
      document.removeEventListener('focusin', handleOutsideInteraction)
    }
  }, [isOpen])

  return (
    <div
      className="event-filter"
      ref={containerRef}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) {
          event.preventDefault()
          setIsOpen(false)
          triggerRef.current?.focus()
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className="event-filter__trigger"
        aria-label={`${label}: ${selectedLabel}`}
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span>{selectedLabel}</span>
        <picture className="event-filter__chevron">
          <source media="(max-width: 767px)" srcSet={chevronDownMobile} />
          <img src={chevronDown} alt="" />
        </picture>
      </button>
      {isOpen && (
        <div className="event-filter__menu" id={listId}>
          <div role="radiogroup" aria-label={label}>
            {options.map((option) => (
              <label className="event-filter__option" key={option.value}>
                <input
                  type="radio"
                  name={listId}
                  value={option.value}
                  checked={option.value === value}
                  onClick={() => {
                    if (option.value === value) {
                      setIsOpen(false)
                      triggerRef.current?.focus()
                    }
                  }}
                  onChange={() => {
                    onChange(option.value)
                    setIsOpen(false)
                    triggerRef.current?.focus()
                  }}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
          {status === 'loading' && (
            <p className="event-filter__status" role="status">Carregando categorias...</p>
          )}
          {status === 'error' && (
            <div className="event-filter__status" role="alert">
              <p>Não foi possível carregar as categorias.</p>
              <button type="button" onClick={onRetry}>Tentar novamente</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

interface EventFiltersBarProps {
  cities: string[]
}

export function EventFiltersBar({ cities }: EventFiltersBarProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedCity = searchParams.get('city')?.trim() ?? ''
  const selectedCategory = searchParams.get('categoryId') ?? ''
  const categoriesQuery = useEventCategories()
  const categories = categoriesQuery.data ?? []
  const categoryOptions = [
    { value: '', label: 'Todas as categorias' },
    ...categories.map((category) => ({
      value: String(category.id),
      label: category.name,
    })),
  ]
  if (selectedCategory && !categoryOptions.some((option) => option.value === selectedCategory)) {
    categoryOptions.push({
      value: selectedCategory,
      label: categoriesQuery.isSuccess
        ? `Categoria não encontrada (ID ${selectedCategory})`
        : `Categoria ${selectedCategory}`,
    })
  }
  const uniqueCities = new Map<string, string>()
  for (const city of [...cities, selectedCity]) {
    const trimmedCity = city.trim()
    if (trimmedCity) {
      const key = trimmedCity.toLocaleLowerCase('pt-BR')
      if (!uniqueCities.has(key) || trimmedCity === selectedCity) {
        uniqueCities.set(key, trimmedCity)
      }
    }
  }
  const cityOptions = [
    { value: '', label: 'Todas as cidades' },
    ...Array.from(uniqueCities.values())
      .sort((a, b) => a.localeCompare(b, 'pt-BR'))
      .map((city) => ({ value: city, label: city })),
  ]

  function updateFilter(key: 'city' | 'categoryId', value: string) {
    setSearchParams(
      (previousParams) => {
        const nextParams = new URLSearchParams(previousParams)
        if (value) {
          nextParams.set(key, value)
        } else {
          nextParams.delete(key)
        }
        nextParams.delete('page')
        return nextParams
      },
      { replace: true },
    )
  }

  return (
    <div className="event-filters" aria-label="Filtros de eventos">
      <span className="event-filters__intro">Explore o melhor de</span>
      <FilterDropdown
        label="Filtrar por cidade"
        value={selectedCity}
        options={cityOptions}
        onChange={(value) => updateFilter('city', value)}
      />
      <FilterDropdown
        label="Filtrar por categoria"
        value={selectedCategory}
        options={categoryOptions}
        onChange={(value) => updateFilter('categoryId', value)}
        status={categoriesQuery.isPending ? 'loading' : categoriesQuery.isError ? 'error' : undefined}
        onRetry={() => void categoriesQuery.refetch()}
      />
    </div>
  )
}
