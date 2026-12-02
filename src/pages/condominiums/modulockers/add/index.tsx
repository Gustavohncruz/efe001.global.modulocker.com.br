import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  ContentWrapper,
  PageContent,
  StepTabs
} from '@/components/wrappers-view'
import type { StepStatus } from '@/components/wrappers-view'
import { InfoBanner } from '@/components/common'
import type { ContentHeader } from '@/types/common'
import { ModulockerStep, SetSelectorStep } from '../components'
import { useModulockerForm } from '../services'
import type { ICondoSet, ModulockerFormValues } from '../../types'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import { withFinishNotice } from '@/helpers/platform-notifications'

const LIST_PATH = '/condominiums/modulockers'

const addHeader: ContentHeader = childHeader(
  commonHeaders.condominiums.modulockers,
  {
    title: 'Incluir Modulocker',
    goBack: LIST_PATH
  }
)

const CondoModulockerAdd = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath(LIST_PATH)
  const { postModulocker, savingModulocker } = useModulockerForm()

  const [activeStep, setActiveStep] = useState(0)
  const [stepStatus, setStepStatus] = useState<[StepStatus, StepStatus]>([
    undefined,
    undefined
  ])
  const [modulockerData, setModulockerData] = useState<ModulockerFormValues>({
    ownerId: '',
    description: ''
  })

  const handleDataStep = (values: ModulockerFormValues) => {
    const { description } = values
    setModulockerData({ ...values, description: description.toUpperCase() })
    setStepStatus(['success', undefined])
    setActiveStep(1)
  }

  const handleSetStep = (set: ICondoSet) => {
    toast
      .promise(
        postModulocker({
          ownerId: modulockerData.ownerId,
          templateId: set.id,
          description: modulockerData.description
        }),
        {
          loading: 'Salvando...',
          success: withFinishNotice('Modulocker adicionado com sucesso!'),
          error: 'Erro ao adicionar modulocker.'
        }
      )
      .then(() => navigate(listPath))
  }

  const steps = [
    {
      title: 'Modulocker',
      status: stepStatus[0],
      content: (
        <ModulockerStep
          initialValues={modulockerData}
          onSubmit={handleDataStep}
        />
      )
    },
    {
      title: 'Configurações',
      status: stepStatus[1],
      content: (
        <SetSelectorStep
          onSubmit={handleSetStep}
          onBack={() => setActiveStep(0)}
          loading={savingModulocker}
        />
      )
    }
  ]

  return (
    <ContentWrapper contentHeader={addHeader}>
      <PageContent>
        <InfoBanner variant="warning">
          Antes de vincular e criar o modulocker, certifique-se de que o
          condomínio já possui complementos cadastrados.
        </InfoBanner>
        <StepTabs steps={steps} activeStep={activeStep} />
      </PageContent>
    </ContentWrapper>
  )
}

export default CondoModulockerAdd
