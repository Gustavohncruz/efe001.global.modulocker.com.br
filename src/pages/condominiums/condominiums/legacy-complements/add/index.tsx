import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { SkeletonCard } from '@/components/common'
import {
  ContentWrapper,
  FormWrapper,
  PageContent
} from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import type { ContentHeader } from '@/types/common'
import { upperToFirstLetter } from '@/utils'
import { LegacyEnrollFields, type LegacyEnrollFormValues } from '../components'
import { emptyLegacyResidentRow } from '../helpers'
import { legacyEnrollValidationSchema } from '../schema'
import { useServicesLegacyCondoKinds } from '../services'

const initialValues: LegacyEnrollFormValues = {
  phone: '',
  residents: [emptyLegacyResidentRow()]
}

const CondoLegacyResidentEnrollAdd = () => {
  const { condominiumId } = useParams<{ condominiumId: string }>()
  const navigate = useNavigate()

  const backPath = useOriginPath(
    `/condominiums/condominiums/resident-enrolls/${condominiumId}`
  )

  const { condoName, legacyKinds, loadingLegacyCondo, loadingLegacyKinds } =
    useServicesLegacyCondoKinds(condominiumId)

  const header: ContentHeader = childHeader(
    commonHeaders.condominiums.residents,
    {
      title: 'Adicionar Destinatários',
      goBack: backPath,
      crumb: upperToFirstLetter(condoName) || 'Destinatários',
      extraCrumbs: ['Adicionar']
    }
  )

  const validationSchema = useMemo(
    () => legacyEnrollValidationSchema(legacyKinds.length),
    [legacyKinds.length]
  )

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        {loadingLegacyCondo || loadingLegacyKinds ? (
          <SkeletonCard mode="section" columnCount={4} actionCount={2} />
        ) : (
          <FormWrapper<LegacyEnrollFormValues>
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={() => undefined}
            onCancel={() => navigate(backPath)}
            confirmLabel="Enviar convite"
            confirmDisabled
          >
            <LegacyEnrollFields kinds={legacyKinds} />
          </FormWrapper>
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default CondoLegacyResidentEnrollAdd
