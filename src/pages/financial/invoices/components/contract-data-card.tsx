import dayjs from 'dayjs'
import { TdItem } from '@/components/common'
import { useTheme } from '@/theme'
import { formatCurrency } from '@/utils'
import {
  CONTRACT_PAYMENT_STATUS_LABEL,
  CONTRACT_STATUS_LABEL,
  type IContractResponse
} from '../../types'

interface ContractDataCardProps {
  contract: IContractResponse
}

const formatDate = (date?: string | null) =>
  date ? dayjs(date).format('DD/MM/YYYY') : '-'

const ContractDataCard = ({ contract }: ContractDataCardProps) => {
  const { theme } = useTheme()

  return (
    <div
      className="rounded-lg border p-4"
      style={{ borderColor: theme.border.secondary }}
    >
      <div className="grid grid-cols-12 gap-3 items-start">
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
          value={CONTRACT_STATUS_LABEL[contract.status] ?? '-'}
          colProps="col-span-6 md:col-span-2"
        />
        <TdItem
          attribute="Situação"
          value={CONTRACT_PAYMENT_STATUS_LABEL[contract.paymentStatus] ?? '-'}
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
          attribute="Equipamento(s)"
          value={contract.obs || '-'}
          colProps="col-span-12"
        />
      </div>
    </div>
  )
}

export { ContractDataCard }
