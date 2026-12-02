/* eslint-disable react-hooks/rules-of-hooks */

import dayjs from 'dayjs'
import { IconWifi, IconWifiOff } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { createTableColumns } from '@/helpers/createTbColumns'
import { TdItem } from '@/components/common'
import type { IConnectionLogResponse } from '@/pages/legacy/types'

const customColumns = () =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const { theme } = useTheme()
        const history = row.original as IConnectionLogResponse
        return (
          <div className="grid grid-cols-12 gap-2">
            <TdItem
              attribute={`Evento ${history.isConnected ? 'Online' : 'Offline'}`}
              value={dayjs(history.createdAt).format('DD/MM/YYYY HH:mm:ss')}
              colProps="col-span-6"
            />
            <TdItem
              value={
                history.isConnected ? (
                  <IconWifi size={18} color={theme.text.success} />
                ) : (
                  <IconWifiOff size={18} color={theme.text.error} />
                )
              }
              colProps="col-span-6 flex justify-end items-center"
            />
          </div>
        )
      },
    },
  ])

export { customColumns }
