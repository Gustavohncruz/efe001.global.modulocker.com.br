import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent, StepTabs } from '@/components/wrappers-view'
import type { StepStatus } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { ModulockerStep, SetSelectorStep } from '../components'
import { useModulockerAddService } from '../services'
import type { IGetSet, ModulockerFormValues } from '../../types'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import { withFinishNotice } from '@/helpers/platform-notifications'

const addHeader: ContentHeader = childHeader(commonHeaders.selfStorage.modulockers, {
  title: 'Incluir Modulocker',
  goBack: '/guarda-volumes/modulockers'
})

const GuardaVolumesModulockersAdd = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/guarda-volumes/modulockers')
  const { postModulocker, savingModulocker } = useModulockerAddService()

  const [activeStep, setActiveStep] = useState(0)
  const [stepStatus, setStepStatus] = useState<[StepStatus, StepStatus]>([
    undefined,
    undefined,
  ])
  const [modulockerData, setModulockerData] = useState<ModulockerFormValues>({
    ownerId: '',
    description: '',
  })

  const handleDataStep = (values: ModulockerFormValues) => {
    setModulockerData(values)
    setStepStatus(['success', undefined])
    setActiveStep(1)
  }

  const handleSetStep = (set: IGetSet) => {
    toast
      .promise(
        postModulocker({
          templateId: set.id,
          description: modulockerData.description,
          ownerId: modulockerData.ownerId,
        }),
        {
          loading: 'Salvando...',
          success: withFinishNotice('Modulocker adicionado com sucesso!'),
          error: 'Erro ao adicionar modulocker.',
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
      ),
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
      ),
    },
  ]

  return (
    <ContentWrapper contentHeader={addHeader}>
      <PageContent>
        <StepTabs steps={steps} activeStep={activeStep} />
      </PageContent>
    </ContentWrapper>
  )
}

export default GuardaVolumesModulockersAdd
