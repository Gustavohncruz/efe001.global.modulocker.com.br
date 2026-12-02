/* eslint-disable react-hooks/rules-of-hooks */

import dayjs from 'dayjs'
import { Divider, TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import { useTheme } from '@/theme'
import type { Theme } from '@/theme/theme'
import { formatCurrency } from '@/utils'
import {
  CONTRACT_PAYMENT_STATUS_LABEL,
  CONTRACT_STATUS_LABEL,
  type ContractPaymentStatus,
  type ContractStatus,
  type IContractResponse
} from '../../types'

const formatDate = (date?: string | null) =>
  date ? dayjs(date).format('DD/MM/YYYY') : '-'

// Replica o mapa `itemColor` do legado (financial/pending-leases/components/list-columns):
// - vermelho: situações críticas (vencida / aguardando confirmação / em atraso)
// - amarelo: exigem atenção (reajuste ou vencimento próximos)
// - demais: cor de texto padrão
const statusColor = (
  theme: Theme,
  status: ContractStatus | ContractPaymentStatus
): string => {
  switch (status) {
    case 'Expired':
    case 'WaitingAck':
    case 'Late':
      return theme.text.error ?? theme.text.primary
    case 'WaitingPriceAdjustment':
    case 'ExpiresSoon':
    case 'AdjustmentSoon':
      return theme.text.warning ?? theme.text.primary
    default:
      return theme.text.primary
  }
}

const customColumns = () =>
  createTableColumns<IContractResponse>([
    {
      id: 'row',
      cell: ({ row }) => {
        const { theme } = useTheme()
        const contract = row.original as IContractResponse
        const adjustment = contract.pendingAdjustment

        return (
          <div className="grid grid-cols-12 items-start gap-2">
            <TdItem
              attribute="Contrato"
              value={contract.code || '-'}
              colProps="col-span-6 md:col-span-2 code"
            />
            <TdItem
              attribute="Estabelecimento"
              value={contract.condoName || '-'}
              colProps="col-span-12 md:col-span-4"
            />
            <TdItem
              attribute="Locatária"
              value={contract.owner?.name || '-'}
              colProps="col-span-12 md:col-span-4"
            />
            <TdItem
              attribute="Status Locação"
              value={
                <div
                  className="font-medium uppercase"
                  style={{ color: statusColor(theme, contract.status) }}
                >
                  {CONTRACT_STATUS_LABEL[contract.status] ?? '-'}
                </div>
              }
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Situação"
              value={
                <div
                  className="font-medium uppercase"
                  style={{ color: statusColor(theme, contract.paymentStatus) }}
                >
                  {CONTRACT_PAYMENT_STATUS_LABEL[contract.paymentStatus] ?? '-'}
                </div>
              }
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Vencimento"
              value={contract.dueDay ?? '-'}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Início da Vigência"
              value={formatDate(contract.startAt)}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Fim da Vigência"
              value={formatDate(contract.endAt)}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Valor"
              value={formatCurrency(contract.price) || '-'}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Próximo Reajuste"
              value={formatDate(contract.nextAdjustmentAt)}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Período de Gratuidade"
              value={
                contract.freeTrial
                  ? `${dayjs(contract.freeTrialStartAt).format('DD/MM/YY')} - ${dayjs(
                      contract.freeTrialFinishAt
                    ).format('DD/MM/YY')}`
                  : '-'
              }
              colProps="col-span-6 md:col-span-4"
            />
            <TdItem
              attribute="Equipamento(s)"
              value={contract.obs || '-'}
              colProps="col-span-12 md:col-span-8"
            />

            {adjustment && (
              <>
                <Divider />
                <div className="col-span-12 font-medium uppercase">
                  Ajuste{' '}
                  {adjustment.adjustmentType === 'Increment'
                    ? 'de Incremento'
                    : 'de Desconto'}{' '}
                  na Próxima Fatura
                </div>
                <TdItem
                  attribute={
                    adjustment.valueType === 'Fixed' ? 'Valor' : 'Valor (%)'
                  }
                  value={
                    adjustment.valueType === 'Fixed'
                      ? formatCurrency(adjustment.adjustmentValue) || '-'
                      : `${adjustment.adjustmentValue}%`
                  }
                  colProps="col-span-4 md:col-span-2"
                />
                <TdItem
                  attribute="Razão"
                  value={adjustment.reason || '-'}
                  colProps="col-span-8 md:col-span-8"
                />
              </>
            )}
          </div>
        )
      }
    }
  ])

export { customColumns }
