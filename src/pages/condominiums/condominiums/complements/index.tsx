import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  ContentWrapper,
  PageContent,
  StepTabs,
  type StepItem
} from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import type {
  ComplementValues,
  IComplementTypesPayload,
  ICondominiumUnitsPayload
} from '../../types'
import { FormComplementType, FormUnits } from './components'
import {
  useComplementActions,
  useGetComplementKindsService,
  useGetUnitKindsService,
  useGetUnitValuesService
} from './services'
import { useServicesCondoContext } from '../../helpers/condo-context'
import { toList } from '../../helpers/response-list'
import { useComplementsStore } from './store'
import {
  areKindsUnchanged,
  areUnitsUnchanged,
  fromKindUnitsToEntries,
  parseDetailsFromResponse,
  parseUnitsResponse
} from './transformers'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const LIST_PATH = '/condominiums/condominiums'

const complementsHeader = (goBack: string, condoName: string): ContentHeader =>
  childHeader(commonHeaders.condominiums.condominiums, {
    title: 'Complementos',
    goBack,
    crumb: condoName || 'Condomínio'
  })

const CondoComplements = () => {
  const { condominiumId } = useParams<{ condominiumId: string }>()
  const condoId = condominiumId ?? ''
  const navigate = useNavigate()
  const listPath = useOriginPath(LIST_PATH)
  const { condoName } = useServicesCondoContext(condoId)

  const { wizard, data } = useComplementsStore()
  const { resetWizard, setActiveStep, setStepStatus } = wizard
  const {
    complementTypes,
    setComplementTypes,
    setComplementDetails,
    resetData
  } = data

  const {
    unitKinds,
    refetchUnitKinds,
    isLoading: loadingKinds
  } = useGetUnitKindsService(condoId)
  const { complementKinds } = useGetComplementKindsService()
  const {
    units,
    refetchUnits,
    isLoading: loadingUnits
  } = useGetUnitValuesService(condoId)
  const {
    postUnitKind,
    loadingUnitKind,
    postUnitKindValues,
    loadingUnitKindValues
  } = useComplementActions()

  const [complementList, setComplementList] = useState<ComplementValues[]>([])

  const entries = useMemo(() => fromKindUnitsToEntries(unitKinds), [unitKinds])

  // Reinicia o wizard ao abrir a tela.
  useEffect(() => {
    resetWizard()
    resetData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [condoId])

  // Reidrata os tipos de complemento a partir do que já está cadastrado.
  useEffect(() => {
    if (unitKinds.length > 0) {
      setComplementTypes(fromKindUnitsToEntries(unitKinds))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unitKinds])

  // Reidrata as quantidades e regras a partir da árvore já cadastrada.
  useEffect(() => {
    setComplementList(parseUnitsResponse(units, complementTypes))
    if (units.length > 0 && complementTypes.length > 0) {
      setComplementDetails(parseDetailsFromResponse(units, complementTypes))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [units, complementTypes])

  const goNextStep = () => {
    setStepStatus(0, 'success')
    setActiveStep(1)
  }

  const handleTypesSubmit = async (values: IComplementTypesPayload) => {
    if (areKindsUnchanged(values, unitKinds)) {
      goNextStep()
      return
    }

    await toast.promise(postUnitKind(values), {
      loading: 'Salvando tipos de complemento...',
      success: 'Tipos de complemento salvos!',
      error: 'Falha ao salvar os tipos de complemento.'
    })

    const fresh = toList(await refetchUnitKinds())
    if (fresh.length > 0) setComplementTypes(fromKindUnitsToEntries(fresh))
    goNextStep()
  }

  const finishUnitsStep = () => {
    setStepStatus(1, 'success')
    navigate(listPath)
  }

  const handleUnitsSubmit = async (values: ICondominiumUnitsPayload[]) => {
    if (areUnitsUnchanged(values, units, complementTypes)) {
      finishUnitsStep()
      return
    }

    await toast.promise(postUnitKindValues({ condoId, data: values }), {
      loading: 'Salvando complementos...',
      success: 'Complementos salvos com sucesso!',
      error: 'Falha ao salvar os complementos.'
    })

    await refetchUnits()
    finishUnitsStep()
  }

  const steps: StepItem[] = [
    {
      title: 'Tipos de Complemento',
      status: wizard.stepStatus[0],
      content: (
        <FormComplementType
          condoId={condoId}
          data={entries}
          complementKinds={complementKinds}
          loading={loadingKinds || loadingUnitKind}
          onSubmit={handleTypesSubmit}
          onCancel={() => navigate(listPath)}
        />
      )
    },
    {
      title: 'Definições dos Complementos',
      status: wizard.stepStatus[1],
      content: (
        <FormUnits
          list={complementList}
          setList={setComplementList}
          tree={units}
          loading={loadingUnits || loadingUnitKindValues}
          onSubmit={handleUnitsSubmit}
          onUnchanged={finishUnitsStep}
          onBack={() => setActiveStep(0)}
          onCancel={() => navigate(listPath)}
        />
      )
    }
  ]

  return (
    <ContentWrapper contentHeader={complementsHeader(listPath, condoName)}>
      <PageContent>
        <StepTabs steps={steps} activeStep={wizard.activeStep} />
      </PageContent>
    </ContentWrapper>
  )
}

export default CondoComplements
