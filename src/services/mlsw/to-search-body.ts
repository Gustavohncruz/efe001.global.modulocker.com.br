/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Traduz o filtro da tela para o corpo da busca do ec025.
 *
 * A tela guarda o filtro no formato da plataforma (`atributo[operador]=valor`,
 * `order[asc]=coluna`), que nasceu para viajar na URL. O ec025 recebe a
 * pesquisa **no corpo de um POST** — texto livre em `query`, o resto em
 * cláusulas. É esta função que faz a ponte, e é o único lugar onde os dois
 * formatos se encontram.
 */

/**
 * O valor da cláusula, no formato que o ec025 exige.
 *
 * `in` e `between` só aceitam array — o backend recusa qualquer outra coisa com
 * 400. E o filtro precisa sobreviver à ida e volta pela URL, onde tudo é
 * string: um array vira `a,b` na querystring e volta como string.
 */
const clauseValue = (operator: string, value: any): any => {
  if (operator !== 'in' && operator !== 'between') return value

  if (Array.isArray(value)) return value

  return String(value)
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
}

export const toSearchBody = (filters: Record<string, any> = {}) => {
  const body: Record<string, any> = {
    limit: filters.limit ?? 20,
    offset: filters.offset ?? 0
  }

  const clauses: { attribute: string; operator: string; value: any }[] = []

  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === '') continue
    if (key === 'limit' || key === 'offset') continue

    if (key === 'search') {
      body.query = decodeURIComponent(String(value))
      continue
    }

    const order = key.match(/^order\[(asc|desc)\]$/)

    if (order) {
      body.order = { attribute: String(value), direction: order[1] }
      continue
    }

    // Ordenação com direção que não é `asc` nem `desc` é descartada, não vira
    // cláusula. Sem isto ela cai na regra geral abaixo e viaja como um filtro
    // pelo atributo `order`, que o ec025 recusa com 400 — e a chave sobrevive na
    // querystring, então o erro volta a cada carga da página.
    if (key.startsWith('order[')) continue

    const clause = key.match(/^([\w.]+)\[(\w+)\]$/)

    if (clause)
      clauses.push({
        attribute: clause[1],
        operator: clause[2],
        value: clauseValue(clause[2], value)
      })
  }

  if (clauses.length) body.filters = clauses

  return body
}
