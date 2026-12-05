import { useNavigate } from 'react-router-dom'
import arrowLeft from '@/assets/figma/arrow-left.svg'

function getHistoryIndex(state: unknown): number {
  if (
    typeof state === 'object' &&
    state !== null &&
    'idx' in state &&
    typeof state.idx === 'number'
  ) {
    return state.idx
  }

  return 0
}

export function MobileDetailsHeader() {
  const navigate = useNavigate()

  function handleBack() {
    if (getHistoryIndex(window.history.state) > 0) {
      navigate(-1)
      return
    }

    navigate('/')
  }

  return (
    <header
      className="mobile-details-header"
      aria-label="Navegação de detalhes"
    >
      <button
        className="mobile-details-header__back"
        type="button"
        aria-label="Voltar"
        onClick={handleBack}
      >
        <img
          src={arrowLeft}
          alt=""
          width={22}
          height={22}
          onError={(event) => {
            event.currentTarget.hidden = true
          }}
        />
      </button>
      <span>Detalhes do Evento</span>
    </header>
  )
}
