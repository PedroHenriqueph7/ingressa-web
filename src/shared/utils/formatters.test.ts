import { describe, expect, it } from 'vitest'
import {
  formatCurrencyBRL,
  formatDocument,
  formatEventShortDate,
} from './formatters'

describe('formatters', () => {
  it('converts an UTC event timestamp to local pt-BR time', () => {
    // Arrange
    const timestamp = '2026-09-12T23:00:00Z'

    // Act
    const result = formatEventShortDate(timestamp)

    // Assert
    expect(result).toBe('12 SET • 20:00')
  })

  it('formats currency including a zero value', () => {
    // Arrange
    const fullPrice = 299.8
    const zeroPrice = 0

    // Act
    const formattedFullPrice = formatCurrencyBRL(fullPrice)
    const formattedZeroPrice = formatCurrencyBRL(zeroPrice)

    // Assert
    expect(formattedFullPrice).toBe('R$ 299,80')
    expect(formattedZeroPrice).toBe('R$ 0,00')
  })

  it('formats CNPJ and CPF document numbers', () => {
    // Arrange
    const cnpj = '45123890000199'
    const cpf = '12345678901'

    // Act
    const formattedCnpj = formatDocument(cnpj)
    const formattedCpf = formatDocument(cpf)

    // Assert
    expect(formattedCnpj).toBe('45.123.890/0001-99')
    expect(formattedCpf).toBe('123.456.789-01')
  })
})
