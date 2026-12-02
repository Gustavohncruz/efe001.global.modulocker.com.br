import dayjs from 'dayjs'

/**
 * @param date data ISO devolvida pela API
 * @returns data/hora em pt-BR (dd/mm/aa hh:mm) ou '-' quando ausente
 */
export const formatDateTime = (date?: string | null): string => {
  const parsed = dayjs(date)
  return date && parsed.isValid() ? parsed.format('DD/MM/YY HH:mm') : '-'
}

/**
 * @param date data ISO devolvida pela API
 * @returns data em pt-BR (dd/mm/aaaa) ou '-' quando ausente
 */
export const formatDate = (date?: string | null): string => {
  const parsed = dayjs(date)
  return date && parsed.isValid() ? parsed.format('DD/MM/YYYY') : '-'
}
