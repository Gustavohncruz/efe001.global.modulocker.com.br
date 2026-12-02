import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { Modal } from '@/components/common'
import type { ContentHeader } from '@/types/common'
import type {
  IVoltsCampaignCreate,
  IVoltsCampaignFormValues
} from '../../types'
import { useServicesVoltsCampaignForm } from '../services'
import { FormCampaign } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const addHeader = childHeader(commonHeaders.voltstation.campaign, {
  title: 'Criar Campanha',
  goBack: '/voltstation/campaign',
  crumb: 'Campanhas'
})

const VoltstationCampaignAdd = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/voltstation/campaign')
  const [hasChanges, setHasChanges] = useState(false)
  const [modalDiscard, setModalDiscard] = useState(false)

  const { postCampaignCreate, loadingCreate } = useServicesVoltsCampaignForm()

  const leave = () => navigate(listPath)

  const handleGoBack = () => (hasChanges ? setModalDiscard(true) : leave())

  const header: ContentHeader = useMemo(
    () => ({ ...addHeader, onGoBack: handleGoBack }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hasChanges]
  )

  const initialValues: IVoltsCampaignFormValues = useMemo(
    () => ({
      ownerId: '',
      description: '',
      startedAt: new Date(),
      media: '',
      devices: []
    }),
    []
  )

  const handleSubmit = (values: IVoltsCampaignFormValues) => {
    const payload: IVoltsCampaignCreate = {
      ...values,
      startedAt: new Date(values.startedAt).toISOString(),
      devices: values.devices?.length ? values.devices : undefined
    }

    toast
      .promise(postCampaignCreate(payload), {
        loading: 'Criando campanha...',
        success: 'Campanha criada com sucesso!'
      })
      .then(() => {
        setHasChanges(false)
        leave()
      })
  }

  return (
    <>
      <ContentWrapper contentHeader={header}>
        <PageContent>
          <FormCampaign
            initialValues={initialValues}
            onSubmit={handleSubmit}
            onDirtyChange={setHasChanges}
            onCancel={handleGoBack}
            loading={loadingCreate}
          />
        </PageContent>
      </ContentWrapper>

      <Modal
        open={modalDiscard}
        title="Alterações não salvas"
        text="Há informações não salvas. Tem certeza que deseja sair?"
        onClose={() => setModalDiscard(false)}
        onConfirm={leave}
      />
    </>
  )
}

export default VoltstationCampaignAdd
