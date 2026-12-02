/* eslint-disable react-hooks/rules-of-hooks */

import { useMemo } from 'react'
import { boxesSize, TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import { useTheme } from '@/theme'
import type { ISetsResponse } from '../../types/set'
import type { Box, BoxSize } from '../../types'

const getBoxesByModule = (set: ISetsResponse): Box[][] =>
  set.modules
    .sort((a, b) => a.address - b.address)
    .map(({ boxes }) =>
      boxesSize(boxes.sort((a, b) => a.graphSlot - b.graphSlot)),
    )

const countBoxesBySize = (boxes: Box[][], size?: BoxSize): number =>
  boxes.flatMap((module) =>
    size
      ? module.filter(({ value }) => value === size)
      : module.filter(({ value }) => value !== 'Control' && value !== 'merged'),
  ).length

const customColumns = () =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const { theme } = useTheme()
        const set = row.original as ISetsResponse
        const boxes = useMemo(() => getBoxesByModule(set), [set])
        return (
          <div className="grid grid-cols-12 gap-2">
            <TdItem
              attribute="Código"
              value={set.code}
              colProps="col-span-6 md:col-span-2 code"
            />
            <TdItem
              attribute="Módulos"
              value={set.modules?.length ?? 0}
              colProps="col-span-3 md:col-span-2"
            />
            <TdItem
              attribute="Boxes"
              value={countBoxesBySize(boxes) ?? 0}
              colProps="col-span-3 md:col-span-2"
            />
            <TdItem
              attribute="Descrição"
              value={set.description}
              colProps="col-span-12 md:col-span-6"
            />
            <div className="col-span-12">
              <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
            </div>
            <div
              className="text-sm col-span-12"
              style={{ color: theme.text.opacity }}
            >
              <span>BOXES:</span>{' '}
              <span>
                P: {countBoxesBySize(boxes, 'P')}, M:{' '}
                {countBoxesBySize(boxes, 'M')}, G:{' '}
                {countBoxesBySize(boxes, 'G')}, GG:{' '}
                {countBoxesBySize(boxes, 'GG')}, XG:{' '}
                {countBoxesBySize(boxes, 'XG')}
              </span>
            </div>
          </div>
        )
      },
    },
  ])

export { customColumns }
