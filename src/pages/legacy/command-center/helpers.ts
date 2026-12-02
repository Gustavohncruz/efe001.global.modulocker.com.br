/**
 * Botões que o backoffice sempre enxerga, mesmo sem estarem provisionados nos
 * `pages` da conta. São ferramentas de suporte, não de operação: depender do
 * provisionamento fazia a ferramenta sumir sem aviso. Ids em minúsculo.
 */
export const BACKOFFICE_ALWAYS_VISIBLE = ['terminal']

/**
 * Extrai os ids de botão do `path` da página provisionada.
 *
 * Formato vindo do backend: `legacy/commandcenter#execsql&terminal&logs`.
 * Sem a entrada da página, ou sem o `#`, devolve lista vazia — nenhum botão
 * aparece, que é o comportamento seguro. O `?.` depois do `[1]` não é
 * decorativo: um path provisionado sem `#` derrubava a tela inteira com
 * `TypeError`.
 */
export const parseCommandButtonParameters = (
  pages: { path: string }[] | undefined,
  page = 'legacy/commandcenter',
) => pages?.find(({ path }) => path.split('#')[0] === page)
  ?.path.split('#')[1]
  ?.split('&') ?? []

/**
 * Decide se um botão da central de comando aparece.
 *
 * Regra base: o id (minúsculo) precisa estar provisionado. A exceção do
 * backoffice existe para as ferramentas de suporte — os demais botões seguem só
 * pela lista da conta, para não mudar o que cada uma já vê hoje.
 */
export const isCommandButtonVisible = (
  buttonId: string,
  buttonParameters: string[],
  isBackoffice: boolean,
) => {
  const id = buttonId.toLowerCase()

  if (buttonParameters.includes(id)) return true

  return isBackoffice && BACKOFFICE_ALWAYS_VISIBLE.includes(id)
}
