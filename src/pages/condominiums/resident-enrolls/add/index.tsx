import { useMemo, useState } from 'react'
import { IconBuildingCommunity } from '@tabler/icons-react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import * as Yup from 'yup'
import { InfoBanner, SelectSheet, SkeletonCard } from '@/components/common'
import { Label } from '@/components/form'
import {
  ContentWrapper,
  FormWrapper,
  PageContent
} from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import type { ContentHeader } from '@/types/common'
import { fixNameCase } from '@/utils'
import type { IPreEnrollPost } from '../../types'
import { RESIDENT_ENROLLS_TEXTS as T } from '../constants/texts'
import { PreEnrollFields, type PreEnrollFormValues } from '../components'
import { emptyResidentRow } from '../helpers'
import { preEnrollValidationSchema } from '../schema'
import { useServicesPreEnrollForm, useServicesUnitStructure } from '../services'
import { useServicesCondoContext } from '../../helpers/condo-context'
import { useServicesCondoOptions } from '../../helpers/condo-options'
import type { ResidentEnrollMode } from '../../helpers'
import { useOriginPath } from '@/hooks/useOriginPath'

const condoResidentsPath = (condominiumId: string) =>
  `/condominiums/condominiums/residents/${condominiumId}`

const RESIDENTS_PATH = '/condominiums/residents'

const INVITE_ENROLL: ResidentEnrollMode[] = ['invite']

const initialValues: PreEnrollFormValues = {
  phone: '',
  residents: [emptyResidentRow()]
}

const CondoResidentEnrollAdd = () => {
  const { condominiumId } = useParams<{ condominiumId?: string }>()
  const navigate = useNavigate()

  const [chosenCondo, setChosenCondo] = useState('')

  const condoId = condominiumId ?? chosenCondo

  const { condoOptions, loadingCondos } = useServicesCondoOptions(
    { enabled: !condominiumId },
    INVITE_ENROLL
  )
  const { condoName, condoEnrollMode } = useServicesCondoContext(condominiumId)

  const blockedReason =
    condoEnrollMode === 'direct'
      ? 'Este condomínio cadastra moradores direto, sem convite. Use o "+ Adicionar" na lista de destinatários.'
      : undefined
  const { unitKinds, unitValues, loadingUnitStructure } =
    useServicesUnitStructure(condoId)
  const { postPreEnroll, loadingPreEnrollForm } = useServicesPreEnrollForm()

  const backPath = useOriginPath(
    condominiumId ? condoResidentsPath(condominiumId) : RESIDENTS_PATH
  )

  const header: ContentHeader = childHeader(
    commonHeaders.condominiums.residents,
    {
      title: T.form.title,
      goBack: backPath,
      crumb: condoName || undefined
    }
  )

  const validationSchema = useMemo(
    () =>
      preEnrollValidationSchema.shape({
        residents: Yup.array()
          .of(
            Yup.object({
              name: Yup.string().min(2).max(80).required(),
              kindValues: Yup.array()
                .of(Yup.string().trim().required())
                .length(unitKinds.length, 'Preencha todos os níveis da unidade')
                .required()
            })
          )
          .min(1)
          .required()
      }),
    [unitKinds.length]
  )

  const handleSubmit = (values: PreEnrollFormValues) => {
    const payload: IPreEnrollPost = {
      phone: `55${values.phone.replace(/\D/g, '')}`,
      condoId,
      names: values.residents.map((row) => ({
        name: fixNameCase(row.name),
        kindValues: row.kindValues,
        isHandi: row.isHandi,
        receiveOnlyOnAccessible: row.receiveOnlyOnAccessible,
        receiveIfood: row.receiveIfood
      }))
    }

    toast
      .promise(postPreEnroll(payload), {
        loading: T.feedback.saving,
        success: T.feedback.saved,
        error: T.feedback.saveError
      })
      .then(() =>
        navigate(
          condominiumId
            ? `${condoResidentsPath(condominiumId)}?tab=enrolls`
            : backPath
        )
      )
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        {blockedReason && (
          <div className="mx-auto mb-3.5 w-full lg:w-4/5">
            <InfoBanner variant="warning">{blockedReason}</InfoBanner>
          </div>
        )}
        <FormWrapper
          key={condoId}
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          onCancel={() => navigate(backPath)}
          confirmLabel={T.form.submit}
          confirmDisabled={
            !condoId || unitKinds.length === 0 || Boolean(blockedReason)
          }
          loading={loadingPreEnrollForm}
        >
          {!condominiumId && (
            <div className="flex flex-col">
              <Label label="Condomínio" required />
              <SelectSheet
                value={chosenCondo}
                options={condoOptions}
                onChange={setChosenCondo}
                icon={<IconBuildingCommunity size={22} />}
                sheetTitle="Selecionar condomínio"
                placeholder="Escolha o condomínio"
                searchPlaceholder="Buscar por nome ou endereço..."
                countLabel={(total) => `${total} condomínios disponíveis`}
                emptyText="Nenhum condomínio encontrado"
                loading={loadingCondos}
              />
            </div>
          )}

          {condoId && loadingUnitStructure ? (
            <SkeletonCard mode="section" columnCount={4} actionCount={2} />
          ) : (
            <PreEnrollFields
              unitKinds={unitKinds}
              unitValues={unitValues}
              disabled={!condoId}
            />
          )}
        </FormWrapper>
      </PageContent>
    </ContentWrapper>
  )
}

export default CondoResidentEnrollAdd
