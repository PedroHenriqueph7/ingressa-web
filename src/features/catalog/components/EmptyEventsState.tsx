import { useSearchParams } from 'react-router-dom'

export function EmptyEventsState() {
  const [, setSearchParams] = useSearchParams()

  function clearFilters() {
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  return (
    <div className="empty-events" role="status">
      <h3>Nenhum evento encontrado</h3>
      <p>Tente ajustar ou limpar os filtros para ver mais experiências.</p>
      <button className="button-primary" type="button" onClick={clearFilters}>
        Limpar filtros
      </button>
    </div>
  )
}
