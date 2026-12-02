import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useLoginStore } from '@/store'
import { usePostSiteVisitService } from '@/services/support'
import type { ContentHeader } from '@/types/common'
import type { ISiteVisitInitialValues } from '../types'
import { FormSupport } from '../components'
import { childHeader } from '@/helpers/headers'
import type { SupportVariant } from '../variants'
import { useOriginPath } from '@/hooks/useOriginPath'

interface SupportAddProps {
  variant: SupportVariant
}

const SupportAdd = ({ variant }: SupportAddProps) => {
  const navigate = useNavigate()
  const { serialNumber } = useParams<{ serialNumber: string }>()

  const { user } = useLoginStore()

  const { mutate: postSiteVisit, isLoading } = usePostSiteVisitService()

  const backPath = useOriginPath(
    serialNumber ? `${variant.basePath}/${serialNumber}` : variant.basePath
  )

  const goBack = () => navigate(backPath)

  const header = useMemo<ContentHeader>(
    () =>
      childHeader(variant.header, {
        title: 'Incluir Atendimento',
        goBack: backPath
      }),
    [variant, backPath]
  )

  const initialValues = useMemo<ISiteVisitInitialValues>(
    () => ({
      user: user?.id ?? '',
      author: user?.name ?? '',
      description: '',
      mlId: serialNumber ?? '',
      mlDescription: '',
      mlSerialNumber: serialNumber ?? ''
    }),
    [serialNumber, user]
  )

  const onSubmit = (values: ISiteVisitInitialValues) => {
    const { mlId: fullId, ...rest } = values
    const [mlId, mlSerialNumber, mlDescription] = fullId.split('/')

    toast
      .promise(
        postSiteVisit({
          ...rest,
          mlId,
          mlSerialNumber: mlSerialNumber ?? rest.mlSerialNumber,
          mlDescription: mlDescription ?? rest.mlDescription,
          mlType: variant.mlType
        }),
        {
          loading: 'Salvando...',
          success: 'Atendimento incluído com sucesso!'
        }
      )
      .then(goBack)
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <FormSupport
          variant={variant}
          initialValues={initialValues}
          submit={onSubmit}
          cancel={goBack}
          loading={isLoading}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { SupportAdd }
