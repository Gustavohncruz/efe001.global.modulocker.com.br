import { formatCurrency } from '@/utils'

/** Formata um valor em centavos como moeda BRL para exibição no input. */
export const centsToInput = (cents: number): string => formatCurrency(cents) || ''

/** Extrai apenas os dígitos do texto digitado, interpretando-os como centavos. */
export const inputToCents = (value: string): number =>
  Number(value.replace(/\D/g, '') || '0')
