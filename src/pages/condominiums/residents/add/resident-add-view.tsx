import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { InfoBanner } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { fixNameCase } from '@/utils'
import { useResidentsBulkServices } from '../services'
import { FormResident, type ResidentFormValues } from '../components'

interface ResidentAddViewProps {
  header: ContentHeader
  listPath: string
  condoOptions: { value: string; label: string }[]
  loadingCondos: boolean
  condoId?: string
  blockedReason?: string
}

const ResidentAddView = ({
  header,
  listPath,
  condoOptions,
  loadingCondos,
  condoId = '',
  blockedReason
}: ResidentAddViewProps) => {
  const navigate = useNavigate()

  const { postResidentsBulk, loadingBulk } = useResidentsBulkServices()

  const initialValues: ResidentFormValues = useMemo(
    () => ({
      name: '',
      phone: '',
      condoId,
      units: [],
      isHandicap: false,
      receiveOnlyOnHandiBoxes: false,
      isIfoodUser: false
    }),
    [condoId]
  )

  const handleSubmit = (values: ResidentFormValues) => {
    const payload = {
      phone: `55${values.phone.replace(/\D/g, '')}`,
      condoId: values.condoId,
      residents: [
        {
          name: fixNameCase(values.name),
          units: values.units,
          isHandicap: values.isHandicap,
          receiveOnlyOnHandiBoxes: values.receiveOnlyOnHandiBoxes,
          isIfoodUser: values.isIfoodUser
        }
      ]
    }

    toast
      .promise(postResidentsBulk(payload), {
        loading: 'Salvando...',
        success: 'Destinatário incluído com sucesso!',
        error: 'Falha ao incluir destinatário.'
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        {blockedReason && (
          <div className="mx-auto mb-3.5 w-full lg:w-4/5">
            <InfoBanner variant="warning">{blockedReason}</InfoBanner>
          </div>
        )}
        <FormResident
          initialValues={initialValues}
          onSubmit={handleSubmit}
          condoOptions={condoOptions}
          loadingCondos={loadingCondos}
          loading={loadingBulk}
          confirmDisabled={Boolean(blockedReason)}
          cancelPath={listPath}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { ResidentAddView }
