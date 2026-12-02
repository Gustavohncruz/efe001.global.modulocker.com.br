import type { FC } from 'react'
import { EmptyState, StepsTimeline } from '@/components/common'
import type { ILegacyTransactionStep } from '../../types'
import { formatDateTime } from '../helpers'

interface TransactionHistoryProps {
  steps: ILegacyTransactionStep[]
}

/**
 * @param steps trilha do legado, já na ordem em que o backend a entrega — ela
 * segue o `IDLOGTRANSACAO`, e não a hora: a trilha do Delphi não é monotônica
 * no tempo de negócio e reordenar por data embaralha o histórico
 */
const TransactionHistory: FC<TransactionHistoryProps> = ({ steps }) =>
  steps.length ? (
    <StepsTimeline
      steps={steps.map((step) => ({
        step: (
          <span className="uppercase">
            {step.step ?? (step.legacyState?.name ?? '-').replace(/_/g, ' ')}
          </span>
        ),
        description: formatDateTime(step.at)
      }))}
    />
  ) : (
    <EmptyState message="Sem histórico para esta encomenda" />
  )

export { TransactionHistory }
