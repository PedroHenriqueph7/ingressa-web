import axios from 'axios'

export class ApiError extends Error {
  readonly status: number | null

  constructor(
    message: string,
    status: number | null,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getResponseMessage(value: unknown): string | null {
  if (typeof value === 'string' && value.trim()) {
    return value
  }

  if (isRecord(value)) {
    const message = value.message ?? value.detail
    if (typeof message === 'string' && message.trim()) {
      return message
    }
  }

  return null
}

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    return new ApiError(
      getResponseMessage(error.response?.data) ??
        error.message ??
        'Não foi possível concluir a solicitação.',
      error.response?.status ?? null,
    )
  }

  if (error instanceof Error) {
    return new ApiError(error.message, null)
  }

  return new ApiError('Ocorreu um erro inesperado.', null)
}
