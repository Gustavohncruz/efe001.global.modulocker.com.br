/* eslint-disable react-hooks/rules-of-hooks */

import dayjs from 'dayjs'
import { TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import { useTheme } from '@/theme'
import type { IEventsResponse } from '../../types'

const customColumns = () =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const { theme, isMobile } = useTheme()
        const event = row.original as IEventsResponse
        return (
          <div className="grid grid-cols-12 gap-2">
            <TdItem
              attribute={`${event.dataType} desde`}
              value={dayjs(event.throubleSince).format('DD/MM/YYYY HH:mm:ss')}
              colProps="col-span-12"
            />
            <div className="col-span-12 mt-2.5 mb-0.5">
              <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
            </div>
            <TdItem
              attribute="Condomínio"
              value={event.condo}
              colProps="col-span-12 md:col-span-6"
            />
            <TdItem
              attribute="Local"
              value={event.local}
              colProps="col-span-12 md:col-span-6"
            />
            <TdItem
              attribute="Código"
              value={event.mlId}
              colProps="col-span-4"
            />
            <TdItem
              attribute="Número de Série"
              value={event.mlSn}
              colProps="col-span-5 md:col-span-4 code"
            />
            <TdItem
              attribute={isMobile ? 'Instalado há:' : 'Tempo de Instalação'}
              value={
                event.installTime
                  ? `${event.installTime} ${event.installTime > 1 ? 'meses' : 'mês'}`
                  : '-'
              }
              colProps="col-span-6 md:col-span-3"
            />

            <div className="col-span-12">
              <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
            </div>
            <div
              className="text-sm col-span-12"
              style={{ color: theme.text.opacity }}
            >
              <span>INSTALAÇÃO:</span>{' '}
              {event.installDate
                ? dayjs(event.installDate).format('DD/MM/YYYY')
                : '-'}
            </div>
            <div
              className="text-sm col-span-12"
              style={{ color: theme.text.opacity }}
            >
              {event.address}
            </div>
          </div>
        )
      },
    },
  ])

export { customColumns }
