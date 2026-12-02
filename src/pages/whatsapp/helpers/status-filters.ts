import type { FilterPillOption } from '@/components/common'

export const WPP_STATUS_FILTERS = {
  enviadas: {
    label: 'Enviadas',
    attribute: 'internalStatus',
    operator: 'eq',
    value: 'SENT'
  },
  falhaEnvio: {
    label: 'Falha no envio',
    attribute: 'internalStatus',
    operator: 'eq',
    value: 'SEND_ERROR'
  },
  erroFormato: {
    label: 'Erro de formato',
    attribute: 'internalStatus',
    operator: 'eq',
    value: 'FORMAT_ERROR'
  },
  entregues: {
    label: 'Entregues',
    attribute: 'effectiveStatus',
    operator: 'in',
    value: 'delivered,read'
  },
  lidas: {
    label: 'Lidas',
    attribute: 'effectiveStatus',
    operator: 'eq',
    value: 'read'
  },
  naoRecebidas: {
    label: 'Não recebidas',
    attribute: 'effectiveStatus',
    operator: 'in',
    value: 'undelivered,failed'
  },
  numeroInvalido: {
    label: 'Número inválido',
    attribute: 'lastErrorFamily',
    operator: 'eq',
    value: 'INVALID_NUMBER'
  }
} satisfies Record<string, FilterPillOption>

/**
 * @returns o recorte no formato de query da listagem (`atributo[operador]=valor`)
 */
export const wppStatusFilterParams = ({
  attribute,
  operator,
  value
}: FilterPillOption): Record<string, string> => ({
  [`${attribute}[${operator}]`]: String(value)
})
