import type { EventDetails } from '../models/catalog.models'

interface PoliciesSectionProps {
  event: EventDetails
}

export function PoliciesSection({ event }: PoliciesSectionProps) {
  const policies = event.policies
  const organizer = event.organizer

  return (
    <div className="event-information">
      {event.description && (
        <section className="event-information__section">
          <h2>Descrição do Evento</h2>
          <p>{event.description}</p>
        </section>
      )}

      {policies?.halfPriceRules && (
        <section className="event-information__section">
          <h2>Regras de Meia-Entrada e Acesso</h2>
          <p>{policies.halfPriceRules}</p>
        </section>
      )}

      {policies?.validationRules && (
        <section className="event-information__section">
          <h2>Validação</h2>
          <p>{policies.validationRules}</p>
        </section>
      )}

      {policies?.ageRatingDetails && (
        <section className="event-information__section">
          <h2>Classificação Indicativa</h2>
          <p>{policies.ageRatingDetails}</p>
        </section>
      )}

      {(organizer?.name || organizer?.document) && (
        <section className="event-information__section">
          <h2>Informações do Promotor</h2>
          <p>
            Produzido por: {organizer.name ?? 'Promotor'}
            {organizer.formattedDocument
              ? ` (CNPJ: ${organizer.formattedDocument})`
              : ''}
          </p>
        </section>
      )}

      {organizer?.supportEmail && (
        <section className="event-information__section">
          <h2>Atendimento</h2>
          <a href={`mailto:${organizer.supportEmail}`}>
            {organizer.supportEmail}
          </a>
        </section>
      )}
    </div>
  )
}
