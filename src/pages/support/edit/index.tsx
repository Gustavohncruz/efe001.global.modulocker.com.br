import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useSupportStore } from '@/store'
import { usePutSiteVisitService } from '@/services/support'
import type { ContentHeader } from '@/types/common'
import type { ISiteVisitInitialValues } from '../types'
import { FormSupport } from '../components'
import { childHeader } from '@/helpers/headers'
import type { SupportVariant } from '../variants'
import { useOriginPath } from '@/hooks/useOriginPath'

interface SupportEditProps {
  variant: SupportVariant
}

const SupportEdit = ({ variant }: SupportEditProps) => {
  const navigate = useNavigate()
  const { serialNumber } = useParams<{ serialNumber: string }>()

  const {
    editVisit: { visit, setVisit }
  } = useSupportStore()

  const { mutate: putSiteVisit, isLoading } = usePutSiteVisitService()

  const backPath = useOriginPath(
    serialNumber ? `${variant.basePath}/${serialNumber}` : variant.basePath
  )

  const goBack = () => {
    setVisit(null)
    navigate(backPath)
  }

  const header = useMemo<ContentHeader>(
    () =>
      childHeader(variant.header, {
        title: 'Editar Atendimento',
        goBack: backPath
      }),
    [variant, backPath]
  )

  const initialValues = useMemo<ISiteVisitInitialValues>(
    () => ({
      user: visit?.user ?? '',
      author: visit?.author ?? '',
      description: visit?.description ?? '',
      mlId: serialNumber ?? visit?.mlSerialNumber ?? '',
      mlDescription: visit?.mlDescription ?? '',
      mlSerialNumber: visit?.mlSerialNumber ?? ''
    }),
    [visit, serialNumber]
  )

  const onSubmit = (values: ISiteVisitInitialValues) => {
    toast
      .promise(
        putSiteVisit({
          modulocker: visit?.modulocker ?? '',
          visit: visit?.id ?? '',
          description: values.description
        }),
        {
          loading: 'Salvando...',
          success: 'Atendimento atualizado com sucesso!'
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

export { SupportEdit }
