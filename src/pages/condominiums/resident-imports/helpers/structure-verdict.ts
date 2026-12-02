import type { IPlanStructure } from '../../types'

const list = (names: string[]) =>
  names.length > 1
    ? `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`
    : names[0]

/**
 * A frase que explica por que a planilha não fecha com o condomínio.
 *
 * O engine reporta `CAMPO_LOCALIZACAO_OBRIGATORIO_AUSENTE` nas três situações, e
 * o código sozinho manda o operador adivinhar. Cada uma tem um conserto
 * diferente, e é o conserto que a frase precisa apontar:
 *
 * - condomínio sem nível nenhum: cadastrar a estrutura antes de importar;
 * - nível exigido que a planilha não trouxe: pedir a coluna, ou conferir se é a
 *   planilha do prédio certo;
 * - linhas soltas sem um nível que as outras têm: preencher na conferência.
 *
 * `undefined` quando a estrutura bate — aí o card mostra o motivo por linha.
 */
export const structureVerdict = (structure?: IPlanStructure): string | undefined => {
  if (!structure) return undefined

  if (!structure.seeded)
    return 'O condomínio não tem níveis de unidade cadastrados. Cadastre a estrutura antes de importar.'

  if (structure.missing.length)
    return `A planilha não traz ${list(structure.missing)}, que o condomínio exige na unidade.`

  if (structure.incompleteRows)
    return `${structure.incompleteRows} linha${structure.incompleteRows > 1 ? 's estão' : ' está'} sem um dos níveis da unidade.`

  if (structure.unknown.length)
    return `A planilha traz ${list(structure.unknown)}, que o condomínio não conhece — esses valores são ignorados.`

  return undefined
}
