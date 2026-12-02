import { type FC, useMemo } from 'react'
import { useTheme } from '@/theme'
import type { OperationSettingResponse } from '../types'
import {
  formatCurrency,
  formatPeriodCount,
  formatPeriodTime,
  formatScheduleRange,
  getOperationModeLabel,
  groupBillingByBox,
} from '../transformers'

interface ViewOperationProps {
  data: OperationSettingResponse
}

const ViewItem: FC<{ label: string; value?: string | number }> = ({ label, value = '-' }) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-col gap-1">
      <span
        className="text-xs font-semibold uppercase"
        style={{ color: theme.text.opacity }}
      >
        {label}
      </span>
      <span className="text-sm font-medium" style={{ color: theme.text.secondary }}>
        {value}
      </span>
    </div>
  )
}

const SectionTitle: FC<{ title: string }> = ({ title }) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-col gap-2">
      <span
        className="text-xs font-bold uppercase"
        style={{ color: theme.text.secondary }}
      >
        {title}
      </span>
      <div style={{ height: 1, backgroundColor: theme.border.secondary }} />
    </div>
  )
}

const ViewOperation: FC<ViewOperationProps> = ({ data }) => {
  const { theme } = useTheme()

  const operationModeLabel = getOperationModeLabel(data.gvOperationMode)

  const billingByBox = useMemo(() => groupBillingByBox(data), [data])

  return (
    <div className="flex flex-col gap-6 py-2 w-full lg:w-4/5 self-center">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {data.ownerName && <ViewItem label="Empresa" value={data.ownerName} />}
        <ViewItem label="Nome" value={data.name} />
        <ViewItem label="Modalidade" value={operationModeLabel} />
        <ViewItem label="Cobrar tarifas" value={data.hasPayment ? 'Sim' : 'Não'} />
      </div>

      {data.hasPayment && (
        <>
          <SectionTitle title="Meios de Pagamento" />
          <div className="grid grid-cols-3 gap-4">
            <ViewItem label="Pix" value={data.pixEnabled ? 'Sim' : 'Não'} />
            <ViewItem
              label="Cartão de Crédito"
              value={data.creditCardEnabled ? 'Sim' : 'Não'}
            />
            <ViewItem
              label="Cartão de Débito"
              value={data.debitCardEnabled ? 'Sim' : 'Não'}
            />
          </div>
        </>
      )}

      {data.hasLimitTime && !!data.daysSettings?.length && (
        <>
          <SectionTitle title="Horários de Funcionamento" />
          <div className="flex flex-col gap-2">
            {data.daysSettings.map((setting, idx) => (
              <div
                key={idx}
                className="grid grid-cols-2 gap-4 text-sm py-2 rounded"
                style={{
                  backgroundColor: theme.background.secondary,
                  color: theme.text.secondary,
                  padding: '8px 12px',
                }}
              >
                <span>
                  {setting.allDays ? 'Todos os dias' : 'Período específico'}
                </span>
                <span className="text-right">
                  {formatScheduleRange(setting)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {billingByBox.length > 0 && (
        <>
          <SectionTitle title="Períodos de Cobrança" />
          <div className="flex flex-col gap-3">
            {billingByBox.map(({ box, periods, extra }) => (
              <div
                key={String(box)}
                className="rounded-lg border overflow-hidden"
                style={{ borderColor: theme.border.secondary }}
              >
                <div
                  className="px-4 py-3 flex items-center gap-2"
                  style={{ backgroundColor: theme.background.secondary }}
                >
                  <span
                    className="text-xl font-bold"
                    style={{ color: theme.text.primary }}
                  >
                    {box}
                  </span>
                  <span className="text-sm" style={{ color: theme.text.opacity }}>
                    {formatPeriodCount(periods.length)}
                  </span>
                </div>

                <div
                  className="grid grid-cols-12 px-4 py-2 text-xs font-semibold uppercase"
                  style={{
                    color: theme.text.opacity,
                    borderTopWidth: 1,
                    borderTopColor: theme.border.secondary,
                  }}
                >
                  <div className="col-span-6">Período</div>
                  <div className="col-span-3 text-right">Qtd.</div>
                  <div className="col-span-3 text-right">Preço</div>
                </div>

                {periods.map((period, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 px-4 py-2 text-sm items-center"
                    style={{
                      borderTopWidth: 1,
                      borderTopColor: theme.border.secondary,
                      color: theme.text.primary,
                    }}
                  >
                    <div className="col-span-6">{period.periodUnit}</div>
                    <div className="col-span-3 text-right">
                      {period.periodUnit === 'Preço único' ? '-' : period.periodTime}
                    </div>
                    <div className="col-span-3 text-right font-medium">
                      {formatCurrency(period.price)}
                    </div>
                  </div>
                ))}

                {extra && (
                  <div
                    className="grid grid-cols-12 px-4 py-2 text-sm items-center"
                    style={{
                      borderTopWidth: 1,
                      borderTopColor: theme.border.secondary,
                      color: theme.text.opacity,
                      backgroundColor: theme.background.secondary,
                    }}
                  >
                    <div className="col-span-6 text-xs uppercase font-semibold">
                      Tarifa adicional
                    </div>
                    <div className="col-span-3 text-right">
                      {formatPeriodTime(extra.periodTime, extra.periodUnit)}
                    </div>
                    <div className="col-span-3 text-right">
                      {formatCurrency(extra.price)}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export { ViewOperation }
