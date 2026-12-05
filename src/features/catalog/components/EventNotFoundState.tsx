import { Link } from 'react-router-dom'

export function EventNotFoundState() {
  return (
    <section className="event-not-found" role="status">
      <h1>Este evento não está disponível</h1>
      <p>O evento pode ter sido removido ou não está mais publicado.</p>
      <Link className="button-primary" to="/">
        Voltar para a vitrine
      </Link>
    </section>
  )
}
