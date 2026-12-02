import type { IResidentImportRow } from '@/pages/condominiums/types'

export const MAX_IMPORT_ROWS = 1000

const PHONE_PATTERN = /^[1-9]\d{7,14}$/

/**
 * @param row linha já no formato do payload
 * @returns os motivos pelos quais a linha seria recusada; vazio quando serve
 */
export const validateRow = (row: IResidentImportRow): string[] => {
  const errors: string[] = []

  if (!PHONE_PATTERN.test(row.phone)) errors.push('Telefone inválido')

  if (row.name.length < 2 || row.name.length > 80)
    errors.push('O nome deve ter entre 2 e 80 caracteres')

  if (row.units.length < 1) errors.push('Informe ao menos um complemento')
  else if (row.units.length > 6)
    errors.push('A unidade deve ter no máximo 6 níveis')

  return errors
}
