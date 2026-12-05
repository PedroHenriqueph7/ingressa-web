import shieldCheck from '@/assets/figma/shield-check.svg'
import { formatCurrencyBRL } from '@/shared/utils/formatters'
import type { EventBatch } from '../models/catalog.models'

interface PricingCardProps {
  salesStatus: string
  eventStatus: string
  currentBatch: EventBatch | null
}

export function PricingCard({
  salesStatus,
  eventStatus,
  currentBatch,
}: PricingCardProps) {
  const isOnSale = salesStatus === 'ON_SALE' && currentBatch !== null
  const isComingSoon =
    salesStatus === 'COMING_SOON' && currentBatch !== null
  const fullPrice = currentBatch
    ? formatCurrencyBRL(currentBatch.fullPrice)
    : ''
  const halfPrice =
    currentBatch && currentBatch.halfPrice !== null
      ? formatCurrencyBRL(currentBatch.halfPrice)
      : null
  const unavailableMessage =
    eventStatus === 'FINISHED' ? 'Evento encerrado' : 'Ingressos esgotados'

  return (
    <aside className="pricing-column" aria-label="Ingressos do evento">
      <section className="pricing-card">
        {currentBatch && (
          <span className="pricing-card__batch">{currentBatch.name}</span>
        )}

        {isOnSale && currentBatch ? (
          <>
            <h2>Precificação ({currentBatch.name})</h2>
            <div className="pricing-card__price">
              <span>Ingresso Inteira</span>
              <strong>{fullPrice}</strong>
            </div>
            {halfPrice !== null && (
              <div className="pricing-card__price pricing-card__price--half">
                <span>Ingresso Meia-Entrada</span>
                <strong>{halfPrice}</strong>
              </div>
            )}
            <p className="pricing-card__note">
              Nota: Taxa de conveniência da plataforma de 10% calculada na etapa
              de checkout.
            </p>
            <button className="button-primary" type="button">
              Garantir Ingresso
            </button>
          </>
        ) : isComingSoon && currentBatch ? (
          <>
            <h2>Vendas em breve</h2>
            <p className="pricing-card__message">
              Vendas iniciam em {currentBatch.startsAtLabel}
            </p>
            <button
              className="button-primary"
              type="button"
              disabled
              aria-disabled="true"
            >
              Vendas em breve
            </button>
          </>
        ) : (
          <>
            <h2>{unavailableMessage}</h2>
            <p className="pricing-card__message">{unavailableMessage}</p>
            <button
              className="button-primary"
              type="button"
              disabled
              aria-disabled="true"
            >
              Esgotado
            </button>
          </>
        )}
      </section>

      <p className="pricing-trust">
        <img
          src={shieldCheck}
          alt=""
          width={20}
          height={20}
          onError={(event) => {
            event.currentTarget.hidden = true
          }}
        />
        <span>
          Pagamento seguro e ingressos disponíveis em Meus Pedidos.
        </span>
      </p>
    </aside>
  )
}
