/* eslint-disable @typescript-eslint/no-explicit-any */

export const phoneValidate = (phone: string): boolean => {
  const digits = phone.replace(/\D/g, '')

  if (digits.length < 10 || digits.length > 11) {
    return false
  }

  const maxRepeated = Math.ceil(digits.length * 0.6)
  const digitCounts: Record<string, number> = {}

  for (const digit of digits) {
    digitCounts[digit] = (digitCounts[digit] || 0) + 1
    if (digitCounts[digit] > maxRepeated) {
      return false
    }
  }

  return true
}

export const removeDigit = (value: any) => {
  const regexRemDig = /\D/g

  if (!value) return value
  if (regexRemDig.test(value)) return value.replace(regexRemDig, '')

  return value
}

export const removePercent = (value: string | number): string | number => {
  if (value.toString().includes('%')) {
    return value.toString().replaceAll('%', '')
  }

  return value
}

export const validateValueTypeOf = (value: string) => {
  if (!value) return false

  const handleValue = value.replace('+', '')
  const isNumber = handleValue.match(/^\d+$/)
  const notNumber = handleValue.match(/\D/)

  if (notNumber) return false
  if (!notNumber && !!isNumber) return true

  return false
}

export const upperToFirstLetter = (value: string) => {
  if (!value) return value

  return value
    .toLowerCase()
    .replace(
      /(^|[^\p{L}\p{N}])(\p{L})/gu,
      (_, sep, letter) => sep + letter.toUpperCase()
    )
}

/** Transforma todo o texto em maiúsculas. */
export const upperCaseText = (value: string) => value.toUpperCase()

export const reduceString = (value: string, maxLength?: number): string => {
  return value.length > (maxLength || 20)
    ? `${value.slice(0, maxLength || 20)}...`
    : value
}

export const handleCodeWithSeparator = (value: any) => {
  const cleanValue = value.replace(/[^0-9]/g, '')
  const formattedValue = cleanValue.split('').join('-')

  return formattedValue
}

/**
 * Remove a pontuação do CNPJ preservando letras (formato alfanumérico) e
 * normalizando-as em maiúsculas.
 */
export const unmaskCNPJ = (cnpj: string): string =>
  cnpj ? cnpj.replace(/[^0-9A-Za-z]/g, '').toUpperCase() : ''

export const formatCNPJ = (cnpj?: string) => {
  if (!cnpj) return ''

  const clean = unmaskCNPJ(cnpj).slice(0, 14)

  if (clean.length !== 14) return cnpj

  return `${clean.slice(0, 2)}.${clean.slice(2, 5)}.${clean.slice(5, 8)}/${clean.slice(8, 12)}-${clean.slice(12, 14)}`
}

/**
 * Valida CNPJ nos dois formatos: numérico e alfanumérico. Nos dois casos os 12
 * primeiros caracteres são a base e os 2 últimos os dígitos verificadores
 * (sempre numéricos). No cálculo, cada caractere vale o seu código ASCII menos
 * 48 ('0' = 0 … '9' = 9, 'A' = 17 … 'Z' = 42).
 */
export const validateCNPJ = (cnpj: string): boolean => {
  const clean = unmaskCNPJ(cnpj)

  if (!/^[0-9A-Z]{12}\d{2}$/.test(clean)) return false
  if (/^(.)\1{13}$/.test(clean)) return false

  const charValue = (char: string) => char.charCodeAt(0) - 48

  const calcCheckDigit = (length: number): number => {
    const weights =
      length === 12
        ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
        : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]

    const sum = weights.reduce(
      (acc, weight, index) => acc + charValue(clean[index]) * weight,
      0
    )

    const rest = sum % 11

    return rest < 2 ? 0 : 11 - rest
  }

  return (
    calcCheckDigit(12) === Number(clean[12]) &&
    calcCheckDigit(13) === Number(clean[13])
  )
}

export const validateCPF = (cpf: string): boolean => {
  const cleanCPF = cpf.replace(/\D/g, '')

  if (cleanCPF.length !== 11 || /^(\d)\1+$/.test(cleanCPF)) return false

  const digits = cleanCPF.split('').map(Number)

  const calcDigit = (slice: number[], weights: number[]): number => {
    const sum = slice.reduce((acc, digit, i) => acc + digit * weights[i], 0)
    const remainder = (sum * 10) % 11
    return remainder >= 10 ? 0 : remainder
  }

  const firstDigit = calcDigit(digits.slice(0, 9), [10, 9, 8, 7, 6, 5, 4, 3, 2])
  const secondDigit = calcDigit(
    digits.slice(0, 10),
    [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]
  )

  return firstDigit === digits[9] && secondDigit === digits[10]
}

/** Normaliza um nome para "Title Case" (mesma regra do app legado). */
export const fixNameCase = (name?: string): string => {
  if (!name) return ''

  const normalized = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

  return normalized
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export const formatCurrency = (value: number | string | null | undefined) => {
  if (value === null || value === undefined || value === '') return ''

  const cents = Number(value)

  if (Number.isNaN(cents)) return ''

  return (cents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  })
}

export const formatPhone = (phone: string) => {
  if (!phone) return ''

  let digits = phone.replace(/\D/g, '')

  if (
    digits.startsWith('55') &&
    (digits.length === 12 || digits.length === 13)
  ) {
    digits = digits.slice(2)
  }

  if (digits.length === 11) {
    return `${digits.slice(0, 2)} ${digits.slice(2, 7)} ${digits.slice(7, 11)}`
  }

  if (digits.length === 10) {
    return `${digits.slice(0, 2)} ${digits.slice(2, 6)} ${digits.slice(6, 10)}`
  }

  return phone
}

/**
 * @param value texto da API que pode ter chegado como UTF-8 lido byte a byte em
 * Latin-1 ("CondomÃ­nio" no lugar de "Condomínio")
 * @returns o texto relido como UTF-8; o valor original quando não há sinal de
 * erro de codificação ou quando os bytes não formam UTF-8 válido
 */
export const fixLatin1Utf8 = (value: string): string => {
  if (!value || !/[ÃÂ]/.test(value)) return value

  try {
    const bytes = Uint8Array.from(value, (char) => {
      const code = char.charCodeAt(0)
      if (code > 255) throw new Error('fora do intervalo Latin-1')
      return code
    })
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return value
  }
}

/**
 * @param name nome completo, com espaços extras ou vazio
 * @returns só o primeiro e o último nome; string vazia quando não há nome
 */
export const simpleName = (name?: string | null): string => {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length <= 1) return parts[0] ?? ''
  return `${parts[0]} ${parts[parts.length - 1]}`
}
