const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const eventDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function getPart(
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
): string {
  return parts.find((part) => part.type === type)?.value ?? ''
}

export function formatCurrencyBRL(value: number): string {
  return Number.isFinite(value) ? currencyFormatter.format(value) : ''
}

export function formatEventShortDate(value: string | null | undefined): string {
  if (!value) {
    return ''
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const parts = eventDateFormatter.formatToParts(date)
  const day = getPart(parts, 'day')
  const month = getPart(parts, 'month').replace('.', '').toLocaleUpperCase('pt-BR')
  const hour = getPart(parts, 'hour')
  const minute = getPart(parts, 'minute')

  return `${day} ${month} • ${hour}:${minute}`
}

export function formatDocument(
  value: string | null | undefined,
): string {
  const trimmedValue = value?.trim()
  if (!trimmedValue) {
    return ''
  }

  const digits = trimmedValue.replace(/\D/g, '')
  const cnpj = digits.match(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/)
  if (cnpj) {
    return `${cnpj[1]}.${cnpj[2]}.${cnpj[3]}/${cnpj[4]}-${cnpj[5]}`
  }

  const cpf = digits.match(/^(\d{3})(\d{3})(\d{3})(\d{2})$/)
  if (cpf) {
    return `${cpf[1]}.${cpf[2]}.${cpf[3]}-${cpf[4]}`
  }

  return trimmedValue
}
