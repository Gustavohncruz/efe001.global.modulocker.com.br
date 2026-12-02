import dayjs from 'dayjs'
import type { StatTone } from '@/components/common'
import type { ICondoResidentUnit } from '../../types'

export const RESIDENT_DEFAULT_FILTERS = { 'residentStatus[eq]': 'Active' }

export const RESIDENT_DEFAULT_ORDER = { 'order[asc]': 'residentName' }

export const residentStatusConfig: Record<
  string,
  { label: string; tone: StatTone }
> = {
  Active: { label: 'Ativo', tone: 'success' },
  Inactive: { label: 'Inativo', tone: 'default' },
  Deleted: { label: 'Deletado', tone: 'error' },
  Blocked: { label: 'Bloqueado', tone: 'error' },
  WaitingAgreement: { label: 'Aguardando aceite', tone: 'warning' },
  Denied: { label: 'Negado', tone: 'error' }
}

/**
 * @param date data ISO devolvida pela API
 * @returns data/hora em pt-BR (dd/mm/aa hh:mm) ou '-' quando ausente
 */
export const formatDateTime = (date?: string | null): string => {
  const parsed = dayjs(date)
  return date && parsed.isValid() ? parsed.format('DD/MM/YY HH:mm') : '-'
}

/**
 * @param units níveis da unidade na ordem da hierarquia do condomínio
 * @returns os níveis concatenados em caixa alta (ex.: "BLOCO 1 · APTO 4001")
 */
export const formatUnits = (units?: ICondoResidentUnit[]): string =>
  units
    ?.map((unit) => `${unit.key ?? ''} ${unit.value ?? ''}`.trim())
    .filter(Boolean)
    .join(' · ')
    .toUpperCase() || ''
