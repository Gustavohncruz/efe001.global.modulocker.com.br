/* eslint-disable react-hooks/rules-of-hooks */

import dayjs from 'dayjs'
import { TdItem, TdTitleTime, Tooltip } from '@/components/common'
import { Checkbox } from '@/components/form'
import { useTheme } from '@/theme/index'
import { createTableColumns } from '@/helpers/createTbColumns'
import { formatCurrency } from '@/utils'
import type { OperationSettingResponse } from '../types'
import { OPERATION_MODE_LABELS } from '../types'

interface CustomColumnsOptions {
  selectedItems: string[]
  onSelectItem: (id: string) => void
}

const customColumns = (options?: CustomColumnsOptions) =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const { theme } = useTheme()

        const operation = row.original as OperationSettingResponse

        const limitedOperation = operation.daysSettings?.length ? 'Sim' : 'Não'
        const hasPayment = operation.hasPayment ? 'Sim' : 'Não'

        const modeLabel =
          OPERATION_MODE_LABELS[String(operation.gvOperationMode)] ??
          String(operation.gvOperationMode)

        const billingInfo = operation.billingPeriods?.length
          ? `Tarifas: ${operation.billingPeriods.map((bp) => `Box ${bp.box}, ${bp.periodTime} ${bp.periodUnit?.toLowerCase() + (bp?.periodTime ? (bp?.periodTime > 1 ? 's' : '') : '')}/${formatCurrency(bp.price)}`).join(', ')}`
          : 'Sem cobrança'

        const extraTaxInfo = operation.extraBilling?.length
          ? `Tarifa Adicional: ${operation.extraBilling.map((eb) => `Box ${eb.box}, ${eb.periodTime} ${eb.periodUnit?.toLowerCase() + (eb?.periodTime ? (eb?.periodTime > 1 ? 's' : '') : '')}/${formatCurrency(eb.price)}`).join(', ')}`
          : 'Sem tarifa adicional'
        return (
          <div className="flex items-center gap-3">
            {options && (
              <div className="flex-none">
                <Tooltip text="Selecionar" direction="right">
                  <Checkbox
                    checked={options.selectedItems.includes(operation.id!)}
                    onCheck={() => options.onSelectItem(operation.id!)}
                  />
                </Tooltip>
              </div>
            )}
            <div className="grid grid-cols-12 gap-2 items-center flex-1">
              <TdTitleTime
                title={operation.name}
                subtitle={`Cadastro: ${dayjs(operation.createdAt).format('DD/MM/YYYY')}`}
              />
              <TdItem
                attribute="Status"
                value={operation.state === 'active' ? 'Ativo' : 'Inativo'}
                colProps="col-span-4 md:col-span-2"
              />
              <TdItem
                attribute="Op. Limitada"
                value={limitedOperation}
                colProps="col-span-4 md:col-span-2"
              />
              <TdItem
                attribute="Cobrança"
                value={hasPayment}
                colProps="col-span-4 md:col-span-2"
              />
              <TdItem
                attribute="Modalidade"
                value={modeLabel}
                colProps="col-span-4 md:col-span-2"
              />
              <TdItem
                attribute="Tarifa Adicional"
                value={operation.hasExtraTax ? 'Sim' : 'Não'}
                colProps="col-span-4 md:col-span-2"
              />
              <TdItem
                attribute="Venda por PIX"
                value={operation.pixEnabled ? 'Sim' : 'Não'}
                colProps="col-span-4 md:col-span-2"
              />
              <div className="col-span-12 mt-2.5 mb-0.5">
                <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
              </div>
              <div
                className="text-xs col-span-12"
                style={{ color: theme.text.opacity }}
              >
                {billingInfo}
              </div>
              <div
                className="text-xs col-span-12"
                style={{ color: theme.text.opacity }}
              >
                {extraTaxInfo}
              </div>
            </div>
          </div>
        )
      }
    }
  ])

export { customColumns }
