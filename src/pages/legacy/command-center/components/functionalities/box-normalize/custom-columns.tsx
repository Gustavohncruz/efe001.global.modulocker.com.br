import { IconCircleCheck, IconAlertTriangle } from '@tabler/icons-react'
import { TdItem, Tooltip } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import { Checkbox } from '@/components/form'
import classNames from 'classnames'

const boxStatusConvert: Record<number, string> = {
  0: 'NÃO REGISTRADO',
  1: 'DISPONÍVEL',
  2: 'AGUARDANDO RETIRADA',
  3: 'RETIRADA EM ANDAMENTO',
  4: 'RETIRADA FINALIZADA',
  5: 'RETIRADA EXPIRADA',
  6: 'FALHA NA ABERTURA',
  7: 'INATIVO',
  8: 'VIOLADO',
}

export type BoxRow = {
  result?: string
  bridge: number
  tag: number
  height: string
  status: number
  opened: string
}

const customColumns = ({
  isMobile,
  successTags,
  selectedItems,
  onSelectItem,
}: {
  isMobile: boolean
  successTags: number[]
  selectedItems: number[]
  onSelectItem: (tag: number) => void
}) =>
  createTableColumns<BoxRow>([
    {
      id: 'row',
      cell: ({ row }) => {
        const box = row.original
        const inSuccessList =
          successTags.includes(box.tag) || box.result === 'success'
        return (
          <div className="grid grid-cols-12 gap-2 items-center">
            <div
              className={classNames('col-span-1 flex justify-start', {
                'row-span-2': isMobile,
              })}
            >
              {!inSuccessList ? (
                <Tooltip text="Selecionar">
                  <Checkbox
                    checked={selectedItems.includes(box.tag)}
                    onCheck={() => onSelectItem(box.tag)}
                  />
                </Tooltip>
              ) : (
                <div className="size-4" />
              )}
            </div>
            <div
              className={classNames(
                `col-span-2 md:col-span-1 flex justify-center md:justify-start`,
                {
                  'row-span-2': isMobile,
                },
              )}
            >
              {inSuccessList ? (
                <Tooltip text="Normalizado com sucesso">
                  <IconCircleCheck size={20} className="text-green-500" />
                </Tooltip>
              ) : (
                <Tooltip
                  text={
                    box.result
                      ? 'Houve falha na tentativa de normalização'
                      : `Box ${boxStatusConvert[box.status]?.toLowerCase()} pendente de normalização`
                  }
                >
                  <IconAlertTriangle
                    size={20}
                    className={box.result ? 'text-red-500' : 'text-yellow-500'}
                  />
                </Tooltip>
              )}
            </div>
            <TdItem
              attribute="Módulo"
              value={box.bridge}
              colProps="col-span-3 md:col-span-2"
            />
            <TdItem
              attribute="Box"
              value={box.tag}
              colProps="col-span-2 md:col-span-2"
            />
            <TdItem
              attribute="Tamanho"
              value={box.height}
              colProps="col-span-4 md:col-span-2"
            />
            <TdItem
              attribute="Status do Box"
              value={boxStatusConvert[box.status]}
              colProps="col-span-5 md:col-span-2"
            />
            <TdItem
              attribute="Porta"
              value={box.opened}
              colProps="col-span-4 md:col-span-2"
            />
          </div>
        )
      },
    },
  ])

export { customColumns }
