import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ContentWrapper,
  PageContent,
  StepTabs
} from '@/components/wrappers-view'
import type { StepStatus } from '@/components/wrappers-view'
import { Spinner } from '@/components/common'
import type { ContentHeader } from '@/types/common'
import {
  ModulockerStep,
  OperationalSettingsStep,
  SetSelectorStep
} from '../components'
import { useModulockerByIdService } from '../services'
import type {
  IGetSet,
  IModulockerManage,
  ModulockerFormValues
} from '../../types'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const editHeader: ContentHeader = childHeader(commonHeaders.selfStorage.modulockers, {
  title: 'Editar Modulocker',
  goBack: '/guarda-volumes/modulockers'
})

const GuardaVolumesModulockersEdit = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/guarda-volumes/modulockers')
  const { modulockerId } = useParams<{ modulockerId: string }>()
  const { modulockerData, loadingModulocker } = useModulockerByIdService(
    modulockerId!
  )

  const [activeStep, setActiveStep] = useState(0)
  const [stepStatus, setStepStatus] = useState<
    [StepStatus, StepStatus, StepStatus]
  >([undefined, undefined, undefined])
  const [staged, setStaged] = useState<Partial<IModulockerManage>>({})

  const basePayload = useMemo<IModulockerManage>(
    () => ({
      id: modulockerData?.id,
      ownerId: modulockerData?.gvOwnerId,
      description: modulockerData?.description ?? '',
      templateId: modulockerData?.template?.id ?? '',
      mode: modulockerData?.mode
    }),
    [modulockerData]
  )

  const payload: IModulockerManage = { ...basePayload, ...staged }

  const dataInitialValues: ModulockerFormValues = {
    ownerId: payload.ownerId ?? '',
    description: payload.description
  }

  const handleDataStep = (values: ModulockerFormValues) => {
    setStaged((prev) => ({ ...prev, ...values }))
    setStepStatus(['success', stepStatus[1], stepStatus[2]])
    setActiveStep(1)
  }

  const handleSetStep = (set: IGetSet) => {
    setStaged((prev) => ({ ...prev, templateId: set.id }))
    setStepStatus(['success', 'success', stepStatus[2]])
    setActiveStep(2)
  }

  const steps = [
    {
      title: 'Modulocker',
      status: stepStatus[0],
      content: (
        <ModulockerStep
          initialValues={dataInitialValues}
          onSubmit={handleDataStep}
        />
      )
    },
    {
      title: 'Configurações',
      status: stepStatus[1],
      content: (
        <SetSelectorStep
          selectedId={payload.templateId}
          confirmLabel="Próximo"
          onSubmit={handleSetStep}
          onBack={() => setActiveStep(0)}
        />
      )
    },
    {
      title: 'Parâmetros Operacionais',
      status: stepStatus[2],
      content: (
        <OperationalSettingsStep
          modulocker={modulockerData}
          data={payload}
          onBack={() => setActiveStep(1)}
          onSuccess={() => navigate(listPath)}
        />
      )
    }
  ]

  return (
    <ContentWrapper contentHeader={editHeader}>
      <PageContent>
        <Spinner active={loadingModulocker} />
        {!loadingModulocker && modulockerData && (
          <StepTabs steps={steps} activeStep={activeStep} />
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default GuardaVolumesModulockersEdit
