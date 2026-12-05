import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import brandSymbol from '@/assets/figma/brand-symbol.svg'
import brandSymbolMobile from '@/assets/figma/brand-symbol-mobile.svg'
import searchIcon from '@/assets/figma/search.svg'
import searchIconMobile from '@/assets/figma/search-mobile.svg'
import ticketIcon from '@/assets/figma/ticket.svg'
import ticketIconMobile from '@/assets/figma/ticket-mobile.svg'

export function Navbar() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const isDetailsPage = /^\/events\/[^/]+\/?$/.test(location.pathname)
  const currentQuery = searchParams.get('q') ?? ''
  const [draft, setDraft] = useState({
    locationKey: location.key,
    value: currentQuery,
  })
  const query = draft.locationKey === location.key ? draft.value : currentQuery

  useEffect(() => {
    if (draft.locationKey !== location.key) {
      return
    }

    const normalizedQuery = query.trim()
    if (normalizedQuery === currentQuery.trim()) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      if (isDetailsPage) {
        const nextParams = new URLSearchParams()
        if (normalizedQuery) {
          nextParams.set('q', normalizedQuery)
        }
        const serializedParams = nextParams.toString()
        navigate({
          pathname: '/',
          search: serializedParams ? `?${serializedParams}` : '',
        })
        return
      }

      setSearchParams(
        (previousParams) => {
          const nextParams = new URLSearchParams(previousParams)
          if (normalizedQuery) {
            nextParams.set('q', normalizedQuery)
          } else {
            nextParams.delete('q')
          }
          nextParams.delete('page')
          return nextParams
        },
        { replace: true },
      )
    }, 400)

    return () => window.clearTimeout(timeoutId)
  }, [
    currentQuery,
    draft.locationKey,
    isDetailsPage,
    location.key,
    navigate,
    query,
    setSearchParams,
  ])

  function updateQuery(value: string) {
    setDraft({ locationKey: location.key, value })
  }

  return (
    <header
      className={`site-header${isDetailsPage ? ' site-header--details' : ''}`}
    >
      <div className="site-header__top">
        <Link className="brand" to="/" aria-label="ingressa - início">
          <span className="brand-mark" aria-hidden="true">
            <img
              className="brand-mark__desktop"
              src={brandSymbol}
              alt=""
              width={36}
              height={36}
              onError={(event) => {
                event.currentTarget.hidden = true
              }}
            />
            <img
              className="brand-mark__mobile"
              src={brandSymbolMobile}
              alt=""
              width={17}
              height={17}
              onError={(event) => {
                event.currentTarget.hidden = true
              }}
            />
          </span>
          <span>ingressa</span>
        </Link>

        <Link className="site-header__explore" to="/#eventos-proximos">
          Explorar eventos
        </Link>

        <label className="site-search">
          <picture className="site-search__icon">
            <source media="(max-width: 767px)" srcSet={searchIconMobile} />
            <img
              src={searchIcon}
              alt=""
              onError={(event) => {
                event.currentTarget.hidden = true
              }}
            />
          </picture>
          <input
            type="search"
            aria-label="Busque por artistas, eventos ou locais"
            placeholder="Busque por artistas, eventos ou locais"
            value={query}
            onChange={(event) => updateQuery(event.currentTarget.value)}
          />
        </label>

        <nav className="site-header__actions" aria-label="Acesso à conta">
          <a href="/login">Login</a>
          <a className="orders-link" href="/orders">
            <picture className="orders-link__icon">
              <source media="(max-width: 767px)" srcSet={ticketIconMobile} />
              <img
                src={ticketIcon}
                alt=""
                onError={(event) => {
                  event.currentTarget.hidden = true
                }}
              />
            </picture>
            Meus Pedidos
          </a>
        </nav>
      </div>
    </header>
  )
}
