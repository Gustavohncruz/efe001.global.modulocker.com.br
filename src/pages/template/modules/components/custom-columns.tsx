/* eslint-disable react-hooks/rules-of-hooks */

import dayjs from 'dayjs'
import { createTableColumns } from '@/helpers/createTbColumns'
import { BuilderLocker, boxesSize, TdItem } from '@/components/common'
import { useTheme } from '@/theme'
import type { IModulesResponse } from '../../types'

const customColumns = () =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const { theme } = useTheme()
        const modules = row.original as IModulesResponse
        const boxes = modules?.boxes
          ?.sort((a, b) => a.graphSlot - b.graphSlot)
          ?.map(({ size, tag, isThermal }) => ({
            size,
            tag,
            isThermal,
          }))
        const boxesBySize = (size: 'P' | 'M' | 'G' | 'GG' | 'XG') =>
          boxes?.filter(({ size: boxSize }) => boxSize === size)?.length
        return (
          <div className="flex gap-5">
            <div className="flex justify-center items-center">
              <BuilderLocker data={boxesSize(modules?.boxes)} size="sm" />
            </div>
            <div className="grid grid-cols-12 gap-2 w-full">
              <TdItem
                attribute="Módulo"
                value={modules.code}
                colProps="col-span-6 md:col-span-2"
              />
              <TdItem
                attribute="Controladora"
                value={
                  boxes?.filter(({ tag }) => tag === 255)?.length
                    ? 'Sim'
                    : 'Não'
                }
                colProps="col-span-6 md:col-span-2"
              />
              <TdItem
                attribute="Descrição"
                value={modules.description}
                colProps="col-span-12 md:col-span-8"
              />
              <div className="col-span-12">
                <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
              </div>
              <div
                className="text-sm col-span-12 md:col-span-8"
                style={{ color: theme.text.opacity }}
              >
                <span>BOXES:</span>{' '}
                <span>
                  P: {boxesBySize('P')}, M: {boxesBySize('M')}, G:{' '}
                  {boxesBySize('G')}, GG: {boxesBySize('GG')}, XG:{' '}
                  {boxesBySize('XG')} | Térmico:{' '}
                  {boxes?.filter(({ isThermal }) => isThermal)?.length}
                </span>
              </div>
              <div
                className="text-sm col-span-12 md:col-span-4"
                style={{ color: theme.text.opacity }}
              >
                <span>Criação:</span>{' '}
                <span>{dayjs(modules.createdAt).format('DD/MM/YYYY')}</span>
              </div>
            </div>
          </div>
        )
      },
    },
  ])

export { customColumns }
