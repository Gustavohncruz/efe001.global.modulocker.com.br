import dayjs from 'dayjs'
import type { DataTableColumn } from '@/components/common'
import type { INetworkLogRead } from '../../types'

const formatSpeed = (value: string) =>
  `${Number(value).toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  })} kbps`

/**
 * @param isMobile no celular a data sai sem o ano e sem os segundos
 */
export const networkLogColumns = (
  isMobile: boolean
): DataTableColumn<INetworkLogRead>[] => [
  {
    id: 'createdAt',
    header: 'Data/Hora',
    width: isMobile ? 110 : 180,
    cell: (entry) => (
      <span className="whitespace-nowrap">
        {dayjs(entry.createdAt).format(
          isMobile ? 'DD/MM HH:mm' : 'DD/MM/YYYY HH:mm:ss'
        )}
      </span>
    )
  },
  {
    id: 'downloadSpeed',
    header: 'Download',
    align: 'right',
    cell: (entry) => formatSpeed(entry.downloadSpeed)
  },
  {
    id: 'uploadSpeed',
    header: 'Upload',
    align: 'right',
    cell: (entry) => formatSpeed(entry.uploadSpeed)
  },
  {
    id: 'pingLatencyMs',
    header: 'Ping',
    align: 'right',
    cell: (entry) => `${entry.pingLatencyMs} ms`
  }
]
