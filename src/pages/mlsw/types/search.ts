/**
 * O descritor de filtros que todo recurso de busca do ec025 publica em
 * `/…/search/filters`.
 *
 * É ele que diz **quais** atributos podem ser filtrados, com que operadores, de
 * que tipo e com que rótulo — inclusive os valores de enum e o texto de cada
 * um. As telas montam o painel a partir daqui, e não de uma lista escrita à
 * mão: filtro novo declarado no backend aparece sem tocar no frontend, e
 * atributo que o índice não conhece nunca chega a ser oferecido.
 */
export interface IMlswSearchFilter {
  attribute: string
  label: string
  type: 'keyword' | 'text' | 'number' | 'date'
  operators: string[]
  enumValues?: string[]
  humanize?: Record<string, string>
  orderable?: boolean
}

export interface IMlswSearchDescriptor {
  filters: IMlswSearchFilter[]
  orders: { attribute: string; label: string }[]
}
