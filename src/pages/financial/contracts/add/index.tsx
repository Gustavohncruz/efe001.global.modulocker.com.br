import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent, StepTabs } from '@/components/wrappers-view'
import {
  FormContractStep,
  FormOwnerStep,
  FormPayerStep
} from '../components'
import { buildContractFormData } from '../helpers/build-form-data'
import { useContractMutations } from '../services'
import type { IContractPayload } from '../../types'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const header = childHeader(commonHeaders.financial.contracts, {
  title: 'Incluir Locação',
  goBack: '/financial/contracts'
})

type StepStatus = 'success' | 'error' | undefined

const FinancialAddContract = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/financial/contracts')
  const { postContract, loadingMutation } = useContractMutations()

  const [activeStep, setActiveStep] = useState(0)
  const [statuses, setStatuses] = useState<StepStatus[]>([
    undefined,
    undefined,
    undefined
  ])
  const [ownerId, setOwnerId] = useState('')
  const [payerId, setPayerId] = useState('')

  const contractInitialValues = useMemo<IContractPayload>(
    () => ({
      startAt: dayjs().format('YYYY-MM-DD'),
      endAt: dayjs().add(1, 'month').format('YYYY-MM-DD'),
      monthsDuration: 1,
      freeTrial: false,
      price: 0,
      dueDay: 1,
      interestPercentage: 1,
      finePercentage: 2,
      obs: '',
      payerId,
      condominium: '',
      autoRenew: false,
      signedContract: false,
      attachments: [],
      code: '',
      activatedAt: dayjs().format('YYYY-MM-DD'),
      adjustmentIndex: '',
      lastAdjustmentAt: undefined
    }),
    [payerId]
  )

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
    toast
      .promise(postContract(buildContractFormData(values)), {
        loading: 'Salvando...',
        success: 'Locação incluída com sucesso!',
        error: 'Não foi possível incluir a locação.'
      })
      .then(() => navigate(listPath))
  }

  const steps = [
    {
      title: 'Locatária',
      status: statuses[0],
      content: (
        <FormOwnerStep initialOwnerId={ownerId} onSubmit={handleOwnerSubmit} />
      )
    },
    {
      title: 'Responsável Financeiro',
      status: statuses[1],
      content: (
        <FormPayerStep
          ownerId={ownerId}
          initialPayerId={payerId}
          onBack={() => setActiveStep(0)}
          onSubmit={handlePayerSubmit}
        />
      )
    },
    {
      title: 'Locação',
      status: statuses[2],
      content: (
        <FormContractStep
          initialValues={contractInitialValues}
          loading={loadingMutation}
          onBack={() => setActiveStep(1)}
          onSubmit={handleContractSubmit}
        />
      )
    }
  ]

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <StepTabs steps={steps} activeStep={activeStep} />
      </PageContent>
    </ContentWrapper>
  )
}

export default FinancialAddContract
