import type { StepItem, StepStatus } from '@/components/wrappers-view'
import type {
  BillingTax,
  DataBillingPeriods,
  DataDaysSettings,
  IOperationFormValues,
} from '../types'
import { FormOperation } from './form-operation'
import { FormBillingPeriod } from './form-billing-period'

/**
 * Configuração para montar as etapas do wizard de operação (inclusão/edição).
 * As regras de exibição (abas) são compartilhadas; os handlers e o estado
 * permanecem na página, que apenas os repassa aqui.
 */
export interface OperationStepsConfig {
  stepStatus: StepStatus[]
  loading: boolean
  operationInitialValues: IOperationFormValues
  scheduleSetting: DataDaysSettings[]
  setScheduleSetting: (v: DataDaysSettings[]) => void
  hasPayment: boolean
  hasLimitTime: boolean
  dataBillingPeriod: DataBillingPeriods[]
  setDataBillingPeriod: (data: DataBillingPeriods[]) => void
  billingTax: BillingTax[]
  setBillingTax: (data: BillingTax[]) => void
  onOperationSubmit: (values: IOperationFormValues) => void
  onBillingSubmit: () => void
  onHasPaymentChange: (v: boolean) => void
  setActiveStep: (step: number) => void
  onCancel: () => void
}

/**
 * Monta as etapas visíveis do wizard conforme `hasPayment`:
 * - sem cobrança: apenas "Operação";
 * - com cobrança: "Operação" + "Período de Cobrança".
 *
 * A tarifa adicional de cada tamanho de box é editada dentro da própria etapa
 * "Período de Cobrança" (no rodapé de cada accordion), não há etapa separada.
 */
export const buildOperationSteps = ({
  stepStatus,
  loading,
  operationInitialValues,
  scheduleSetting,
  setScheduleSetting,
  hasPayment,
  hasLimitTime,
  dataBillingPeriod,
  setDataBillingPeriod,
  billingTax,
  setBillingTax,
  onOperationSubmit,
  onBillingSubmit,
  onHasPaymentChange,
  setActiveStep,
  onCancel,
}: OperationStepsConfig): StepItem[] => {
  const steps: StepItem[] = [
    {
      title: 'Operação',
      status: stepStatus[0],
      content: (
        <FormOperation
          initialValues={operationInitialValues}
          loading={loading}
          scheduleSetting={scheduleSetting}
          setScheduleSetting={setScheduleSetting}
          existingBillingPeriods={dataBillingPeriod}
          formSubmit={onOperationSubmit}
          onHasPaymentChange={onHasPaymentChange}
          confirmLabel={hasPayment ? 'Próximo' : 'Salvar'}
          onCancel={onCancel}
        />
      ),
    },
  ]

  if (hasPayment) {
    steps.push({
      title: 'Período de Cobrança',
      status: stepStatus[1],
      content: (
        <FormBillingPeriod
          loading={loading}
          hasLimitTime={hasLimitTime}
          dataBillingPeriod={dataBillingPeriod}
          setDataBillingPeriod={setDataBillingPeriod}
          billingTax={billingTax}
          setBillingTax={setBillingTax}
          formSubmit={onBillingSubmit}
          onBack={() => setActiveStep(0)}
          onCancel={onCancel}
          confirmLabel="Salvar"
        />
      ),
    })
  }

  return steps
}
