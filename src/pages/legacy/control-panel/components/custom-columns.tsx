import { TdItem, Tooltip } from '@/components/common'
import { Checkbox } from '@/components/form'
import { createTableColumns } from '@/helpers/createTbColumns'
import type { ILegacyControlPanelBoxes, StatusTransaction } from '../../types'

interface CustomColumnsOptions {
  selectedItems: string[]
  onSelectItem: (id: string) => void
}

/**
 * @param options seleção em massa; ausente, a linha não exibe o checkbox
 */
const customColumns = (options?: CustomColumnsOptions) =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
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

        const modulocker = row.original as ILegacyControlPanelBoxes
        const id = String(modulocker.tag)
        return (
          <div className="flex items-center gap-3">
            {options && (
              <div className="flex-none">
                <Tooltip text="Selecionar" direction="right">
                  <Checkbox
                    checked={options.selectedItems.includes(id)}
                    onCheck={() => options.onSelectItem(id)}
                  />
                </Tooltip>
              </div>
            )}
            <div className="grid flex-1 grid-cols-12 items-center gap-2">
              <TdItem
                attribute="Módulo"
                value={modulocker.address}
                colProps="col-span-4 md:col-span-2 xl:col-span-1"
              />
              <TdItem
                attribute="Box"
                value={modulocker.tag}
                colProps="col-span-4 md:col-span-2 xl:col-span-1"
              />
              <TdItem
                attribute="Tamanho"
                value={modulocker.height}
                colProps="col-span-4 md:col-span-2 xl:col-span-1"
              />
              <TdItem
                attribute="Status do Box"
                value={boxStatusConvert[modulocker.status]}
                colProps="col-span-8 md:col-span-6 xl:col-span-3"
              />
              <TdItem
                attribute="Porta"
                value={modulocker?.opened ? 'Aberta' : 'Fechada'}
                colProps="col-span-4 md:col-span-4 xl:col-span-2"
              />
              {modulocker?.transaction && (
                <TdItem
                  attribute="Detalhes"
                  value={formatTransaction(modulocker?.transaction)}
                  colProps="col-span-12 md:col-span-8  xl:col-span-4"
                />
              )}
            </div>
          </div>
        )
      },
    },
  ])

const formatTransaction = (transactions: StatusTransaction) => {
  const { idtransaction, iduser } = transactions
  return `TRANSAÇÃO: ${idtransaction}, USUÁRIO: ${iduser}`
}

export { customColumns }
