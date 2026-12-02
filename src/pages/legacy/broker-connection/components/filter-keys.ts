/** Chaves dos filtros da tela, no formato `atributo[operador]` da API. */
export const SERIAL_KEY = 'serialNumber[in]'
export const TYPE_KEY = 'isConnected[eq]'
export const PERIOD_FROM = 'createdAt[gte]'
export const PERIOD_TO = 'createdAt[lte]'

/** Filtros multivalorados trafegam como CSV numa única chave. */
export const splitCsv = (value: unknown): string[] =>
  value ? String(value).split(',').filter(Boolean) : []

/** Recorta só a parte "YYYY-MM-DD" do valor guardado no filtro. */
export const dayPart = (value: unknown): string =>
  value ? String(value).slice(0, 10) : ''
