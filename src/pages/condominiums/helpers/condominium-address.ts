const UNSET_STREET = 'não informado'

/**
 * @param condo cadastro do condomínio; só os campos de endereço são lidos
 * @returns "Rua, número - Cidade/UF", ou `undefined` quando o logradouro não
 * foi informado
 */
export const formatCondominiumAddress = (condo: {
  rua?: string
  numero?: string
  cidade?: string
  uf?: string
}): string | undefined => {
  const street = condo.rua?.trim()
  if (!street || street.toLowerCase() === UNSET_STREET) return undefined

  return `${street}, ${condo.numero} - ${condo.cidade}/${condo.uf}`
}
