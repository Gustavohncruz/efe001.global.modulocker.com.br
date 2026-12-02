/* eslint-disable react-hooks/rules-of-hooks */

import { useMemo } from 'react'
import { TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import type { IPagesResponse } from '../../types'
import { reduceString } from '@/utils'
import dayjs from 'dayjs'

const customColumns = () =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const page = row.original as IPagesResponse
        const menu = useMemo(() => {
          const parent = page.name.split('#')[0]
          const child = page.name.split('#')[1]

          if (!child) {
            return parent
          }

          return `${parent} 🠒 ${child}`
        }, [page])
        return (
          <div className="grid grid-cols-12 gap-2">
            <TdItem
              attribute="Menu"
              value={menu}
              colProps="col-span-12 md:col-span-6 lg:col-span-4"
            />
            <TdItem
              attribute="Path"
              value={reduceString(page.path, 30)}
              colProps="col-span-12 md:col-span-6 lg:col-span-4"
            />
            <TdItem
              attribute="Criação"
              value={dayjs(page.createdAt).format('DD/MM/YYYY')}
              colProps="col-span-6 lg:col-span-2"
            />
            <TdItem
              attribute="Status"
              value={page.state === 'active' ? 'Ativo' : 'Inativo'}
              colProps="col-span-6 lg:col-span-2"
            />
          </div>
        )
      }
    }
  ])

export { customColumns }
