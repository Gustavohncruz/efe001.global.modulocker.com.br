import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useLoginStore } from '@/store'
import { useOperationsWizardStore } from '../store'
import { usePutOperationService } from '../services'
import { StepTabs, buildOperationSteps } from '../components'
import { ViewOperation } from '../components/view-operation'
import type {
  IOperationFormValues,
  DataBillingPeriods,
  BillingTax,
  DataDaysSettings,
  OperationSettingResponse,
} from '../types'
import {
  buildExtraTaxFromResponse,
  isSinglePriceBilling,
  normalizeBillingBoxes,
  stripRowKeys,
  toOperationBasePayload,
  toOperationFormValues,
  withRowKeys,
} from '../transformers'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const editHeader: ContentHeader = childHeader(commonHeaders.selfStorage.operations, {
  title: 'Editar Operação',
  goBack: '/guarda-volumes/operations'
})

interface OperationEditWizardProps {
  responseData: OperationSettingResponse
}

/**
 * Etapas de edição. O estado local é inicializado a partir de `responseData`;
 * a página remonta este componente (via `key`) quando a operação muda, então
 * não há necessidade de sincronizar estado com `useEffect`.
 */
const OperationEditWizard = ({ responseData }: OperationEditWizardProps) => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/guarda-volumes/operations')
  const { wizard, data } = useOperationsWizardStore()
  const { putOperation, operationLoading } = usePutOperationService()

  const [scheduleSetting, setScheduleSetting] = useState<DataDaysSettings[]>(
    responseData.daysSettings ?? []
  )
  const [dataBillingPeriod, setDataBillingPeriod] = useState<DataBillingPeriods[]>(
    withRowKeys(normalizeBillingBoxes(responseData.billingPeriods))
  )
  const [billingTax, setBillingTax] = useState<BillingTax[]>(
    buildExtraTaxFromResponse(responseData)
  )
  const [hasPayment, setHasPayment] = useState(responseData.hasPayment ?? true)

  const singlePrice = isSinglePriceBilling(dataBillingPeriod)

  const { resetWizard, setStepStatus, setActiveStep } = wizard
  const { setOperation, clearData } = data

  useEffect(() => {
    resetWizard()
  }, [resetWizard])

  const cancel = () => {
    clearData()
    navigate(listPath)
  }

  // Mantém os valores editados ao navegar entre etapas (o form desmonta ao
  // trocar de aba, então reidratamos via initialValues + enableReinitialize).
  const [operationInitialValues, setOperationInitialValues] =
    useState<IOperationFormValues>(() => toOperationFormValues(responseData))

  const saveAndExit = (payload: Parameters<typeof putOperation>[0]) =>
    toast
      .promise(putOperation(payload), {
        loading: 'Salvando...',
        success: 'Operação editada com sucesso!',
        error: 'Erro ao editar operação.',
      })
      .then(() => {
        clearData()
        navigate(listPath)
      })

  const handleOperationSubmit = (values: IOperationFormValues) => {
    setOperationInitialValues(values)
    const base = toOperationBasePayload(values, scheduleSetting, responseData.id)

    if (!values.hasPayment) {
      saveAndExit({
        ...base,
        hasExtraTax: false,
        billingPeriods: [],
        extraBilling: [],
      })
      return
    }

    setOperation(base)
    setStepStatus(0, 'success')
    setActiveStep(1)
  }

  const handleBillingSubmit = () => {
    // Etapa final: preço único não tem tarifa adicional; caso contrário a tarifa
    // adicional por box (validada em FormBillingPeriod) é enviada em extraBilling.
    const billingPeriods = stripRowKeys(dataBillingPeriod)

    if (singlePrice) {
      saveAndExit({
        ...data.operation,
        hasExtraTax: false,
        billingPeriods,
        extraBilling: [],
      }).then(() => setStepStatus(1, 'success'))
      return
    }

    saveAndExit({
      ...data.operation,
      billingPeriods,
      hasExtraTax: true,
      extraBilling: [...billingTax],
    }).then(() => setStepStatus(1, 'success'))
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
    onCancel: cancel,
  })

  return <StepTabs steps={steps} activeStep={wizard.activeStep} />
}

const GuardaVolumesOperationsEdit = () => {
  const isGvOwner = useLoginStore().currentAccount?.type === 'gvowner'
  const { data } = useOperationsWizardStore()
  const responseData = data.responseData
  const { clearData } = data

  // Rede de segurança para saídas que não passam por cancel/saveAndExit (botão
  // de voltar do cabeçalho, botão voltar do navegador — ambos navegam direto,
  // sem chamar os handlers do wizard). O clearData é adiado e cancelado no
  // cleanup: em StrictMode o React monta, desmonta e remonta de forma síncrona
  // sem sair da página de fato, e o remonte cancela o timer antes de disparar.
  const pendingClearRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    clearTimeout(pendingClearRef.current)
    return () => {
      pendingClearRef.current = setTimeout(clearData, 0)
    }
  }, [clearData])

  return (
    <ContentWrapper contentHeader={editHeader}>
      <PageContent>
        {isGvOwner ? (
          <ViewOperation data={responseData} />
        ) : (
          <OperationEditWizard
            key={responseData.id || 'new'}
            responseData={responseData}
          />
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default GuardaVolumesOperationsEdit
