import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useOperationsWizardStore } from '../store'
import { usePostOperationService } from '../services'
import { StepTabs, buildOperationSteps } from '../components'
import type {
  IOperationFormValues,
  DataBillingPeriods,
  BillingTax,
  DataDaysSettings,
} from '../types'
import { isSinglePriceBilling, stripRowKeys, toOperationBasePayload } from '../transformers'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const addHeader: ContentHeader = childHeader(commonHeaders.selfStorage.operations, {
  title: 'Incluir Tarifa',
  goBack: '/guarda-volumes/operations'
})

const GuardaVolumesOperationsAdd = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/guarda-volumes/operations')
  const { wizard, data } = useOperationsWizardStore()
  const { postOperation, operationLoading } = usePostOperationService()

  const [scheduleSetting, setScheduleSetting] = useState<DataDaysSettings[]>([])
  const [dataBillingPeriod, setDataBillingPeriod] = useState<DataBillingPeriods[]>([])
  const [billingTax, setBillingTax] = useState<BillingTax[]>([])
  const [hasPayment, setHasPayment] = useState(true)

  const singlePrice = isSinglePriceBilling(dataBillingPeriod)

  const { resetWizard, setStepStatus, setActiveStep } = wizard
  const { setOperation, setBillingPeriods, startData, clearData } = data

  // A store persistida nasce ao abrir o wizard e é apagada ao sair dele — mas
  // cancelar/salvar já limpam explicitamente (ver goToList), então este efeito
  // é só a rede de segurança para saídas que não passam por lá (botão de
  // voltar do cabeçalho, botão voltar do navegador). O clearData é adiado num
  // setTimeout e cancelado no cleanup: em StrictMode o React monta, desmonta e
  // remonta o componente de forma síncrona (sem essa saída real acontecer), e
  // o remonte cancela o timer antes de disparar.
  const pendingClearRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    resetWizard()
    startData()
    clearTimeout(pendingClearRef.current)

    return () => {
      pendingClearRef.current = setTimeout(clearData, 0)
    }
  }, [resetWizard, startData, clearData])

  const goToList = () => {
    clearData()
    navigate(listPath)
  }

  const save = (
    payload: Parameters<typeof postOperation>[0],
    onSuccess?: () => void
  ) =>
    toast
      .promise(postOperation(payload), {
        loading: 'Salvando...',
        success: 'Operação incluída com sucesso!',
        error: 'Erro ao incluir operação.',
      })
      .then(() => {
        onSuccess?.()
        goToList()
      })

  // Mantém os valores preenchidos ao navegar entre etapas (o form desmonta ao
  // trocar de aba, então reidratamos via initialValues + enableReinitialize).
  const [operationInitialValues, setOperationInitialValues] =
    useState<IOperationFormValues>({
      name: '',
      owner: '',
      operationMode: '0',
      showMultipleAskToFinish: false,
      hasPayment: true,
      pixEnabled: true,
      creditCardEnabled: true,
      debitCardEnabled: true,
      hasLimitTime: true,
    })

  const handleOperationSubmit = (values: IOperationFormValues) => {
    setOperationInitialValues(values)
    const base = toOperationBasePayload(values, scheduleSetting)

    if (!values.hasPayment) {
      save({ ...base, hasExtraTax: false, billingPeriods: [], extraBilling: [] })
      return
    }

    setOperation(base)
    setBillingPeriods([])
    setStepStatus(0, 'success')
    setActiveStep(1)
  }

  const handleBillingSubmit = () => {
    // Etapa final: preço único não tem tarifa adicional; caso contrário a tarifa
    // adicional por box (validada em FormBillingPeriod) é enviada em extraBilling.
    const billingPeriods = stripRowKeys(dataBillingPeriod)

    if (singlePrice) {
      save(
        {
          ...data.operation,
          hasExtraTax: false,
          billingPeriods,
          extraBilling: [],
        },
        () => setStepStatus(1, 'success')
      )
      return
    }

    save(
      {
        ...data.operation,
        billingPeriods,
        hasExtraTax: true,
        extraBilling: [...billingTax],
      },
      () => setStepStatus(1, 'success')
    )
  }

  const steps = buildOperationSteps({
    stepStatus: wizard.stepStatus,
    loading: operationLoading,
    operationInitialValues,
    scheduleSetting,
    setScheduleSetting,
    hasPayment,
    hasLimitTime: data.operation.hasLimitTime,
    dataBillingPeriod,
    setDataBillingPeriod,
    billingTax,
    setBillingTax,
    onOperationSubmit: handleOperationSubmit,
    onBillingSubmit: handleBillingSubmit,
    onHasPaymentChange: setHasPayment,
    setActiveStep,
    onCancel: goToList,
  })

  return (
    <ContentWrapper contentHeader={addHeader}>
      <PageContent>
        <StepTabs steps={steps} activeStep={wizard.activeStep} />
      </PageContent>
    </ContentWrapper>
  )
}

export default GuardaVolumesOperationsAdd
