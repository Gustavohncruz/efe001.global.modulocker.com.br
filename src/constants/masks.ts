/**
 * Máscaras de inputs usadas com o componente <InputMask />.
 * Padrão: 9 = dígito, A = letra, X = alfanumérico, * = qualquer caractere.
 */

/**
 * Atende aos dois formatos de CNPJ: o numérico (11.222.333/0001-81) e o
 * alfanumérico (12.ABC.345/01DE-35), cuja raiz/ordem aceita letras e cujos
 * dois dígitos verificadores continuam numéricos.
 */
export const cnpjMask = 'XX.XXX.XXX/XXXX-99'
export const cpfMask = '999.999.999-99'
export const cepMask = '99999-999'

export type MaskPattern = string | ((value: string) => string)

export interface NormalizedMask {
  pattern: MaskPattern
  normalize: (value: string) => string
}

/**
 * @param value telefone cru, digitado ou colado, com ou sem máscara
 * @returns só os dígitos, sem os zeros à esquerda
 */
export const normalizeBrPhone = (value: string): string =>
  value.replace(/\D/g, '').replace(/^0+/, '')

export const brPhoneMask: NormalizedMask = {
  pattern: (value) =>
    value.length <= 10 ? '(99) 9999-9999' : '(99) 99999-9999',
  normalize: normalizeBrPhone
}
