/**
 * @param raw telefone como veio da planilha, com máscara, "+55" ou zero de operadora
 * @returns o telefone em E.164 sem "+", que é a forma que a plataforma guarda
 */
export const normalizeImportPhone = (raw: string): string => {
  const digits = String(raw ?? '')
    .replace(/\D/g, '')
    .replace(/^0+/, '')

  if (digits.length === 10 || digits.length === 11) return `55${digits}`

  return digits
}
