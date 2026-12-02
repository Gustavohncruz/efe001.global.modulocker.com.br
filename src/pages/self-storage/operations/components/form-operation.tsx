import { type FC, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useFormikContext } from 'formik'
import { IconAlertTriangle, IconCreditCard } from '@tabler/icons-react'
import { FormTitle, Input, Select, Switch } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { Modal } from '@/components/common'
import { useTheme } from '@/theme'
import { useLoginStore } from '@/store'
import { buildOperationFormSchema } from '../schema'
import { OPERATION_MODE_OPTIONS } from '../types'
import type {
  DataBillingPeriods,
  DataDaysSettings,
  IOperationFormValues,
} from '../types'
import { SINGLE_PRICE_UNIT } from '../transformers'
import { SelectOwnerField } from './select-owner-field'
import { ScheduleSetting } from './schedule-setting'

interface FormOperationProps {
  initialValues: IOperationFormValues
  loading?: boolean
  scheduleSetting: DataDaysSettings[]
  setScheduleSetting: (v: DataDaysSettings[]) => void
  /** Períodos de cobrança já cadastrados, usados nos avisos ao desativar flags. */
  existingBillingPeriods?: DataBillingPeriods[]
  formSubmit: (values: IOperationFormValues) => void
  onHasPaymentChange?: (v: boolean) => void
  onBack?: () => void
  onCancel: () => void
  confirmLabel?: string
}

const PaymentSwitches: FC = () => {
  const { values, setFieldValue } = useFormikContext<IOperationFormValues>()
  const { theme } = useTheme()

  const handlePaymentMethod = (
    name: keyof IOperationFormValues,
    checked: boolean
  ) => {
    const { pixEnabled, creditCardEnabled, debitCardEnabled } = values
    if (!checked) {
      const isLastEnabled =
        (name === 'pixEnabled' && !creditCardEnabled && !debitCardEnabled) ||
        (name === 'creditCardEnabled' && !pixEnabled && !debitCardEnabled) ||
        (name === 'debitCardEnabled' && !pixEnabled && !creditCardEnabled)
      if (isLastEnabled) {
        toast.error('Deve haver pelo menos um meio de pagamento habilitado.')
        return
      }
    }
    setFieldValue(name, checked)
  }

  return (
    <div
      className="rounded-lg p-4 flex flex-col gap-3"
      style={{ border: `1px solid ${theme.border.secondary}` }}
    >
      <FormTitle
        title="Meios de Pagamento"
        icon={<IconCreditCard size={20} />}
      />
      {[
        { name: 'pixEnabled' as const, label: 'Pix' },
        { name: 'creditCardEnabled' as const, label: 'Cartão de Crédito' },
        { name: 'debitCardEnabled' as const, label: 'Cartão de Débito' }
      ].map(({ name, label }) => (
        <div key={name} className="flex items-center justify-between">
          <span className="text-sm">{label}</span>
          <Switch
            checked={values[name] as boolean}
            onCheck={() =>
              handlePaymentMethod(name, !(values[name] as boolean))
            }
          />
        </div>
      ))}
    </div>
  )
}

const PAYMENT_OFF_WARNING =
  'Existe(m) período(s) de cobrança cadastrado(s). Ao desativar a cobrança de tarifas, e salvar as informações, todos os períodos serão excluídos.'
const LIMIT_TIME_OFF_WARNING =
  'Existe(m) período(s) de cobrança cadastrado(s) com preço único. Ao desativar o campo limitar operação, e salvar as informações, todos os períodos serão excluídos.'

const FormOperationInner: FC<{
  scheduleSetting: DataDaysSettings[]
  setScheduleSetting: (v: DataDaysSettings[]) => void
  isBackoffice: boolean
  limitTimeError: boolean
  existingBillingPeriods: DataBillingPeriods[]
  onHasPaymentChange?: (v: boolean) => void
}> = ({
  scheduleSetting,
  setScheduleSetting,
  isBackoffice,
  limitTimeError,
  existingBillingPeriods,
  onHasPaymentChange
}) => {
  const { values, setFieldValue } = useFormikContext<IOperationFormValues>()
  const [confirmAction, setConfirmAction] = useState<{
    text: string
    onConfirm: () => void
  } | null>(null)

  const isMultiple = useMemo(
    () => values.operationMode === '1',
    [values.operationMode]
  )

  const hasSinglePriceBilling = useMemo(
    () =>
      existingBillingPeriods.some(
        (p) => p.justForPeriod || p.periodUnit === SINGLE_PRICE_UNIT
      ),
    [existingBillingPeriods]
  )

  const handleOperationMode = (value: string) => {
    setFieldValue('operationMode', value)
    // Legado: showMultipleAskToFinish = !!value (liga ao selecionar qualquer modalidade)
    setFieldValue('showMultipleAskToFinish', Boolean(value))
  }

  const applyHasPayment = (checked: boolean) => {
    setFieldValue('hasPayment', checked)
    onHasPaymentChange?.(checked)
    const paymentMethods = checked
    setFieldValue('pixEnabled', paymentMethods)
    setFieldValue('creditCardEnabled', paymentMethods)
    setFieldValue('debitCardEnabled', paymentMethods)
  }

  const handleHasPayment = (checked: boolean) => {
    // Ao desligar com períodos cadastrados, só aplica a alteração (remoção dos
    // meios de pagamento e ocultação das etapas) após confirmação do modal.
    if (!checked && existingBillingPeriods.length > 0) {
      setConfirmAction({
        text: PAYMENT_OFF_WARNING,
        onConfirm: () => applyHasPayment(checked),
      })
      return
    }
    applyHasPayment(checked)
  }

  const handleHasLimitTime = (checked: boolean) => {
    // Mesmo critério: desligar com cobrança de preço único exige confirmação.
    if (!checked && hasSinglePriceBilling) {
      setConfirmAction({
        text: LIMIT_TIME_OFF_WARNING,
        onConfirm: () => setFieldValue('hasLimitTime', checked),
      })
      return
    }
    setFieldValue('hasLimitTime', checked)
  }

  return (
    <div className="flex flex-col gap-5">
      {isBackoffice && <SelectOwnerField />}

        <Input name="name" label="Nome" required maxLength={100} />

        <Select
          name="operationMode"
          label="Modalidade"
          required
          options={OPERATION_MODE_OPTIONS}
          onChange={handleOperationMode}
          placeholder="Selecionar modalidade..."
        />

        {isMultiple && (
          <div className="flex items-center justify-between">
            <span className="text-sm flex-1">
              Exibir ao locatário "Deseja continuar utilizando este box?", antes
              do vencimento
            </span>
            <Switch name="showMultipleAskToFinish" />
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-sm">Cobrar tarifas</span>
          <Switch
            checked={values.hasPayment}
            onCheck={() => handleHasPayment(!values.hasPayment)}
          />
        </div>

        {values.hasPayment && <PaymentSwitches />}

        <div className="flex items-center justify-between">
          <span className="text-sm">Limitar operação</span>
          <Switch
            checked={values.hasLimitTime}
            onCheck={() => handleHasLimitTime(!values.hasLimitTime)}
          />
        </div>

        {values.hasLimitTime && (
          <div>
            <ScheduleSetting
              errorValidation={limitTimeError}
              scheduleSetting={scheduleSetting}
              setScheduleSetting={setScheduleSetting}
            />
          </div>
        )}

        <Modal
          open={!!confirmAction}
          title="Atenção"
          text={confirmAction?.text ?? ''}
          Icon={<IconAlertTriangle size={20} />}
          confirmText="Confirmar"
          closeText="Cancelar"
          onClose={() => setConfirmAction(null)}
          onConfirm={() => {
            confirmAction?.onConfirm()
            setConfirmAction(null)
          }}
        />
    </div>
  )
}

const FormOperation: FC<FormOperationProps> = ({
  initialValues,
  loading = false,
  scheduleSetting,
  setScheduleSetting,
  existingBillingPeriods = [],
  formSubmit,
  onHasPaymentChange,
  onBack,
  onCancel,
  confirmLabel = 'Próximo'
}) => {
  const isBackoffice = useLoginStore().currentAccount?.type === 'backoffice'
  const [limitTimeError, setLimitTimeError] = useState(false)

  const validationSchema = useMemo(
    () => buildOperationFormSchema(isBackoffice),
    [isBackoffice]
  )

  // O erro só permanece visível enquanto não houver período cadastrado, então
  // incluir um período já o oculta sem precisar de efeito colateral.
  const showLimitTimeError = limitTimeError && scheduleSetting.length === 0

  const handleSubmit = (values: IOperationFormValues) => {
    // owner é validado pelo schema (obrigatório p/ backoffice); aqui só resta o
    // período de operação, que não é um campo do Formik — sinalizamos via borda
    // de erro no container do ScheduleSetting, no estilo dos demais inputs.
    if (values.hasLimitTime && scheduleSetting.length === 0) {
      setLimitTimeError(true)
      return
    }
    setLimitTimeError(false)
    formSubmit(values)
  }

  return (
    <FormWrapper<IOperationFormValues>
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
      enableReinitialize
      onBack={onBack}
      onCancel={onCancel}
      confirmLabel={confirmLabel}
      loading={loading}
    >
      <FormOperationInner
        scheduleSetting={scheduleSetting}
        setScheduleSetting={setScheduleSetting}
        isBackoffice={isBackoffice}
        limitTimeError={showLimitTimeError}
        existingBillingPeriods={existingBillingPeriods}
        onHasPaymentChange={onHasPaymentChange}
      />
    </FormWrapper>
  )
}

export { FormOperation }
