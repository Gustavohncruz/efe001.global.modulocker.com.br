/* eslint-disable react-hooks/rules-of-hooks */

import dayjs from 'dayjs'
import { IconWifi, IconWifiOff } from '@tabler/icons-react'
import { TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import { useTheme } from '@/theme'
import type { IConnectionLogResponse } from '../../types'
import classNames from 'classnames'

// Duração entre o evento e o anterior da lista; o primeiro (mais recente)
// é comparado com o momento atual, pois a conexão ainda está em curso.
const connectionTime = (createdAt: string, reference: string | undefined) => {
  const minutes = Math.abs(
    dayjs(reference ?? undefined).diff(dayjs(createdAt), 'minute')
  )

  return `${minutes.toLocaleString('pt-BR')} ${minutes > 1 ? 'minutos' : 'minuto'}`
}

/**
 * @param showSerial exibe o número de série de cada registro — usado quando há
 * mais de um modulocker selecionado e a listagem mistura equipamentos.
 */
const customColumns = (showSerial = false) =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row, table }) => {
        const { theme, isMobile } = useTheme()
        const log = row.original as IConnectionLogResponse
        const rows = table.getRowModel().rows
        const previous = rows[row.index - 1]?.original as
          | IConnectionLogResponse
          | undefined

        return (
          <div className="grid grid-cols-12 gap-2">
            <TdItem
              attribute="Data/Hora"
              value={dayjs(log.createdAt).format('DD/MM/YYYY HH:mm:ss')}
              colProps={classNames('col-span-6', {
                'md:col-span-4': !showSerial,
                'md:col-span-3': showSerial
              })}
            />
            <TdItem
              attribute={`Período de ${log.isConnected ? 'Conexão' : 'Desconexão'}`}
              value={connectionTime(log.createdAt, previous?.createdAt)}
              colProps={classNames('col-span-6', {
                'md:col-span-4': !showSerial,
                'md:col-span-3': showSerial
              })}
            />
            {showSerial && (
              <TdItem
                attribute="Nº de Série"
                value={log.serialNumber}
                colProps="col-span-6 md:col-span-2"
              />
            )}
            <TdItem
              attribute="Conexão"
              value={
                <div
                  className={classNames(
                    'flex items-center justify-end gap-1.5',
                    {
                      'justify-start': isMobile
                    }
                  )}
                >
                  {log.isConnected ? (
                    <IconWifi size={18} color={theme.text.success} />
                  ) : (
                    <IconWifiOff size={18} color={theme.text.error} />
                  )}
                  <span
                    style={{
                      color: log.isConnected
                        ? theme.text.success
                        : theme.text.error
                    }}
                  >
                    {log.isConnected ? 'Conectado' : 'Desconectado'}
                  </span>
                </div>
              }
              colProps={classNames('col-span-12', {
                'md:col-span-4': !showSerial,
                'md:col-span-4 md:col-start-9': showSerial,
                'text-right': !isMobile
              })}
            />
          </div>
        )
      }
    }
  ])

export { customColumns }
