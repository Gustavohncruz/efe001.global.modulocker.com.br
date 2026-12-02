import { useState } from 'react'
import {
  IconCash,
  IconCashOff,
  IconChevronDown,
  IconChevronUp
} from '@tabler/icons-react'
import {
  CodeValue,
  IconButton,
  StepsTimeline,
  TdItem,
  Tooltip
} from '@/components/common'
import { useTheme } from '@/theme'
import { formatCurrency, formatPhone } from '@/utils'
import {
  formatDateTime,
  formatTransactionState,
  hasPayment,
  isCollected,
  showValue
} from '../transformers'
import type { ILocationResponse } from '../types'

interface LocationRowProps {
  location: ILocationResponse
}

const PaymentMode = ({ paid }: { paid: boolean }) => (
  <Tooltip text={paid ? 'Com Pagamento' : 'Sem Pagamento'} direction="top">
    <span className="inline-flex">
      {paid ? <IconCash size={18} /> : <IconCashOff size={18} />}
    </span>
  </Tooltip>
)

const LocationRow = ({ location }: LocationRowProps) => {
  const { theme, isMobile } = useTheme()
  const [expanded, setExpanded] = useState(false)

  const hasSteps = location.steps?.length > 0
  const collected = isCollected(location.transactionState)

  return (
    <div className="flex flex-col">
      <div className="flex items-start gap-3">
        <div className="grid grid-cols-12 gap-2 items-center flex-1">
          <TdItem
            attribute="Código"
            value={
              <CodeValue valueType="code">
                {showValue(location.code).toString()}
              </CodeValue>
            }
            colProps="col-span-6 md:col-span-2"
          />
          <TdItem
            attribute="Local"
            value={showValue(location.locationName)}
            colProps="col-span-6 md:col-span-2"
          />
          <TdItem
            attribute="Modulocker"
            value={showValue(location.modulockerLocation)}
            colProps="col-span-6 md:col-span-2"
          />
          <TdItem
            attribute="Locatário"
            value={location.userPhone ? formatPhone(location.userPhone) : '-'}
            colProps="col-span-6 md:col-span-2"
          />
          <TdItem
            attribute="Tamanho"
            value={showValue(location.boxSize)}
            colProps="col-span-4 md:col-span-1"
          />
          <TdItem
            attribute="Box"
            value={showValue(location.boxTag)}
            colProps="col-span-4 md:col-span-1"
          />
          <TdItem
            attribute="Modo"
            value={<PaymentMode paid={hasPayment(location.expireAt)} />}
            colProps="col-span-4 md:col-span-2"
          />
          {!isMobile && (
            <div className="col-span-12 mt-2.5 mb-0.5">
              <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
            </div>
          )}
          <TdItem
            attribute="Início da Locação"
            value={formatDateTime(location.deliveredAt)}
            colProps="col-span-6 md:col-span-2"
          />
          <TdItem
            attribute="Validade da Locação"
            value={formatDateTime(location.expireAt)}
            colProps="col-span-6 md:col-span-2"
          />
          <TdItem
            attribute={collected ? 'Coletada em' : 'Finalizada em'}
            value={formatDateTime(location.finishedAt)}
            colProps="col-span-6 md:col-span-2"
          />
          <TdItem
            attribute="Código de Coleta"
            value={
              location.collectCode ? (
                <CodeValue valueType="password">
                  {showValue(location.collectCode).toString()}
                </CodeValue>
              ) : (
                '-'
              )
            }
            colProps="col-span-6 md:col-span-2"
          />
          <TdItem
            attribute="Status"
            value={formatTransactionState(location.transactionState)}
            colProps="col-span-8 md:col-span-2"
          />
          <TdItem
            attribute="Total"
            value={formatCurrency(location.amount)}
            colProps="col-span-4 md:col-span-2"
          />
        </div>

        {hasSteps && (
          <Tooltip
            text={expanded ? 'Ocultar histórico' : 'Ver histórico'}
            direction="left"
          >
            <IconButton onClick={() => setExpanded((prev) => !prev)}>
              {expanded ? (
                <IconChevronUp size={18} color={theme.text.primary} />
              ) : (
                <IconChevronDown size={18} color={theme.text.primary} />
              )}
            </IconButton>
          </Tooltip>
        )}
      </div>

      {hasSteps && (
        <div
          className="grid transition-all duration-300 ease-in-out"
          style={{
            gridTemplateRows: expanded ? '1fr' : '0fr',
            opacity: expanded ? 1 : 0
          }}
        >
          <div className="overflow-hidden">
            <div className="pt-2">
              <div
                className="mt-2 rounded-md border p-4"
                style={{ borderColor: theme.border.secondary }}
              >
                <span
                  className="text-sm font-semibold"
                  style={{ color: theme.text.primary }}
                >
                  Histórico das Atualizações
                </span>
                <hr
                  className="my-3"
                  style={{
                    borderColor: theme.border.secondary,
                    opacity: 0.5
                  }}
                />
                <StepsTimeline
                  steps={location.steps.map((step) => ({
                    step: formatTransactionState(step.step),
                    description: formatDateTime(step.createdAt)
                  }))}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export { LocationRow }
