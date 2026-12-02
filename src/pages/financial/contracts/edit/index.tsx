import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent, StepTabs } from '@/components/wrappers-view'
import { Spinner } from '@/components/common'
import {
  FormContractStep,
  FormOwnerStep,
  FormPayerStep
} from '../components'
import { buildContractFormData } from '../helpers/build-form-data'
import { useContractMutations, useGetContractsService } from '../services'
import type { IContractPayload } from '../../types'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

type StepStatus = 'success' | 'error' | undefined

const FinancialEditContract = () => {
  const { contractId } = useParams<{ contractId: string }>()
  const navigate = useNavigate()

  const listPath = useOriginPath('/financial/contracts')

  const { contractsData, loadingContracts } = useGetContractsService({
    'id[eq]': contractId
  })

  const contract = useMemo(() => contractsData?.[0], [contractsData])

  const { putContract, ackContract, postAttachment, loadingMutation } =
    useContractMutations()

  const [activeStep, setActiveStep] = useState(0)
  const [statuses, setStatuses] = useState<StepStatus[]>([
    undefined,
    undefined,
    undefined
  ])
  const [ownerId, setOwnerId] = useState('')
  const [payerId, setPayerId] = useState('')

  const effectiveOwnerId = ownerId || contract?.owner?.id || ''
  const effectivePayerId = payerId || contract?.payer?.id || ''

  const contractInitialValues = useMemo<IContractPayload | null>(() => {
    if (!contract) return null
    return {
      id: contract.id,
      startAt: contract.startAt,
      endAt: contract.endAt,
      monthsDuration: Number(contract.monthsDuration ?? 0),
      freeTrial: contract.freeTrial ?? false,
      freeTrialStartAt: contract.freeTrialStartAt ?? undefined,
      freeTrialFinishAt: contract.freeTrialFinishAt ?? undefined,
      price: Number(contract.price ?? 0),
      dueDay: Number(contract.dueDay ?? 0),
      interestPercentage: Number(contract.interestPercentage ?? 0),
      finePercentage: Number(contract.finePercentage ?? 0),
      obs: contract.obs ?? '',
      ownerId: effectiveOwnerId || undefined,
      payerId: effectivePayerId || undefined,
      condominium: `${contract.condoId}/${contract.condoName}`,
      autoRenew: contract.autoRenew ?? false,
      signedContract: contract.signedContract ?? false,
      attachments: [],
      code: contract.code ?? '',
      activatedAt: contract.activatedAt,
      status: contract.status,
      adjustmentIndex: contract.adjustmentIndex ?? '',
      lastAdjustmentAt: contract.lastAdjustmentAt ?? undefined
    }
  }, [contract, effectiveOwnerId, effectivePayerId])

  const handleOwnerSubmit = (id: string) => {
    setOwnerId(id)
    setStatuses(['success', undefined, undefined])
    setActiveStep(1)
  }

  const handlePayerSubmit = (id: string) => {
    setPayerId(id)
    setStatuses(['success', 'success', undefined])
    setActiveStep(2)
  }

  const handleContractSubmit = (values: IContractPayload) => {
    // Contratos em "Aguardando Confirmação" saem desse status pelo endpoint
    // de ack; PUT /contract sozinho não confirma a locação.
    const isWaitingAck = contract?.status === 'WaitingAck'
    const contractId = contract?.id ?? ''

    const { attachments = [], ...contractValues } = values
    const formData = buildContractFormData(contractValues)

    const request = isWaitingAck
      ? ackContract({ contractId, data: formData })
      : putContract(formData)

    const goToList = () => navigate(listPath)

    toast
      .promise(request, {
        loading: 'Salvando...',
        success: isWaitingAck
          ? 'Locação confirmada com sucesso!'
          : 'Locação atualizada com sucesso!',
        error: isWaitingAck
          ? 'Não foi possível confirmar a locação.'
          : 'Não foi possível atualizar a locação.'
      })
      .then(() => {
        if (!attachments.length) return goToList()

        return toast
          .promise(postAttachment({ contractId, attachments }), {
            loading: 'Enviando anexos...',
            success: 'Anexo(s) incluído(s) com sucesso!',
            error:
              'A locação foi salva, mas não foi possível enviar o(s) anexo(s).'
          })
          .then(goToList)
      })
  }

  const header = childHeader(commonHeaders.financial.contracts, {
    title: contract?.status === 'WaitingAck'
        ? 'Confirmar Dados da Locação'
        : 'Editar Locação',
    goBack: '/financial/contracts'
  })

  const steps = [
    {
      title: 'Locatária',
      status: statuses[0],
      content: (
        <FormOwnerStep
          initialOwnerId={effectiveOwnerId}
          onSubmit={handleOwnerSubmit}
        />
      )
    },
    {
      title: 'Responsável Financeiro',
      status: statuses[1],
      content: (
        <FormPayerStep
          ownerId={effectiveOwnerId}
          initialPayerId={effectivePayerId}
          onBack={() => setActiveStep(0)}
          onSubmit={handlePayerSubmit}
        />
      )
    },
    {
      title: 'Locação',
      status: statuses[2],
      content: contractInitialValues && (
        <FormContractStep
          initialValues={contractInitialValues}
          loading={loadingMutation}
          status={contract?.status}
          onBack={() => setActiveStep(1)}
          onSubmit={handleContractSubmit}
        />
      )
    }
  ]

  return (
    <ContentWrapper contentHeader={header}>
      <Spinner active={loadingContracts} />
      <PageContent>
        <StepTabs steps={steps} activeStep={activeStep} />
      </PageContent>
    </ContentWrapper>
  )
}

export default FinancialEditContract
