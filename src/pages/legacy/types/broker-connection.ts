/** Formatos aceitos pelo endpoint de exportação do log de conexão. */
export type BrokerExportType = 'excel' | 'csv'

/** Ponto da timeline de conexão montado a partir do log. */
export interface IBrokerTimelinePoint {
  date: string
  isConnected: boolean
}
