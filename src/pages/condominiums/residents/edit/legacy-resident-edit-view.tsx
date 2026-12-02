import { useMemo } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import * as Yup from 'yup'
import { FormTitle, Input, Switch } from '@/components/form'
import { SkeletonCard } from '@/components/common'
import {
  ContentWrapper,
  FormWrapper,
  PageContent
} from '@/components/wrappers-view'
import { MESSAGES } from '@/constants/messages'
import type { ContentHeader } from '@/types/common'
import { fixNameCase, formatPhone, upperToFirstLetter } from '@/utils'
import type { ILegacyUserComplement } from '../../types'
import { useServicesLegacyResident } from '../services'
import { RetryState } from '../components'

interface LegacyResidentFormValues {
  name: string
  phone: string
  isHandicap: boolean
  receiveInCommonBoxes: boolean
  complements: Record<string, string>
}

interface LegacyComplementField extends ILegacyUserComplement {
  label: string
}

const legacyResidentSchema = Yup.object().shape({
  name: Yup.string().trim().required(MESSAGES.validation.required).max(200)
})

interface LegacyResidentEditViewProps {
  buildHeader: (condoName: string) => ContentHeader
  listPath: string
}

const LegacyResidentEditView = ({
  buildHeader,
  listPath
}: LegacyResidentEditViewProps) => {
  const { residentId, condominiumId } = useParams<{
    residentId: string
    condominiumId: string
  }>()
  const [searchParams] = useSearchParams()
  const condoId = condominiumId ?? searchParams.get('condoId') ?? undefined
  const navigate = useNavigate()

  const {
    legacyResident,
    getLegacyResident,
    loadingLegacyResident,
    legacyResidentError,
    patchLegacyResident,
    loadingPatch
  } = useServicesLegacyResident(residentId)

  const modulockers = useMemo(
    () =>
      (legacyResident?.modulockers ?? []).filter(
        (modulocker) => !condoId || modulocker.condoId === condoId
      ),
    [legacyResident, condoId]
  )

  const complementFields = useMemo<LegacyComplementField[]>(
    () =>
      modulockers.flatMap((modulocker) =>
        modulocker.complements.map((complement) => ({
          ...complement,
          label:
            modulockers.length > 1
              ? `${upperToFirstLetter(complement.kind)} (${modulocker.mcmDescription || modulocker.mlSN})`
              : upperToFirstLetter(complement.kind)
        }))
      ),
    [modulockers]
  )

  const condoName = upperToFirstLetter(modulockers[0]?.condoDescription ?? '')

  const initialValues = useMemo<LegacyResidentFormValues>(
    () => ({
      name: legacyResident?.name ?? '',
      phone: formatPhone(legacyResident?.phone ?? '') || '',
      isHandicap: Boolean(legacyResident?.isHandicap),
      receiveInCommonBoxes: Boolean(legacyResident?.receiveInCommonBoxes),
      complements: Object.fromEntries(
        complementFields.map((complement) => [complement.id, complement.value])
      )
    }),
    [legacyResident, complementFields]
  )

  const handleSubmit = (values: LegacyResidentFormValues) => {
    if (!residentId) return

    toast
      .promise(
        patchLegacyResident(residentId, {
          name: fixNameCase(values.name),
          isHandicap: values.isHandicap,
          receiveInCommonBoxes: values.receiveInCommonBoxes,
          complements: complementFields.map((complement) => ({
            id: complement.id,
            value: values.complements[complement.id] ?? ''
          }))
        }),
        {
          loading: 'Salvando...',
          success: 'Morador(a) atualizado(a) com sucesso!',
          error: 'Falha ao atualizar o(a) morador(a).'
        }
      )
      .then(() => navigate(listPath))
  }

  const body = () => {
    if (loadingLegacyResident && !legacyResident)
      return <SkeletonCard mode="section" />

    if (legacyResidentError && !legacyResident)
      return (
        <RetryState
          message="Não foi possível carregar o(a) morador(a)."
          onRetry={() => getLegacyResident()}
        />
      )

    return (
      <FormWrapper<LegacyResidentFormValues>
        initialValues={initialValues}
        validationSchema={legacyResidentSchema}
        enableReinitialize
        loading={loadingPatch}
        confirmLabel="Salvar"
        onCancel={() => navigate(listPath)}
        onSubmit={handleSubmit}
      >
        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-12 md:col-span-6">
            <Input name="name" label="Nome" maxLength={200} required />
          </div>
          <div className="col-span-12 md:col-span-6">
            <Input
              name="phone"
              label="Telefone"
              disabled
              warning="O telefone do legado não é trocado por aqui"
            />
          </div>
          <div className="col-span-12 md:col-span-6">
            <Switch name="isHandicap" label="Acessibilidade" />
          </div>
          <div className="col-span-12 md:col-span-6">
            <Switch
              name="receiveInCommonBoxes"
              label="Recebe também em box comum"
            />
          </div>
        </div>

        {complementFields.length > 0 && (
          <>
            <FormTitle title="Unidade" />
            <div className="grid grid-cols-12 gap-3">
              {complementFields.map((complement) => (
                <div className="col-span-12 md:col-span-6" key={complement.id}>
                  <Input
                    name={`complements.${complement.id}`}
                    label={complement.label}
                    maxLength={50}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </FormWrapper>
    )
  }

  return (
    <ContentWrapper contentHeader={buildHeader(condoName)}>
      <PageContent>{body()}</PageContent>
    </ContentWrapper>
  )
}

export { LegacyResidentEditView }
