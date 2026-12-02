import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { Modal } from '@/components/common'
import type { ContentHeader } from '@/types/common'
import type {
  IVoltsCampaignCreate,
  IVoltsCampaignFormValues
} from '../../types'
import {
  useServicesGetVoltsCampaignById,
  useServicesVoltsCampaignForm
} from '../services'
import { FormCampaign } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const editHeader = childHeader(commonHeaders.voltstation.campaign, {
  title: 'Editar Campanha',
  goBack: '/voltstation/campaign',
  crumb: 'Campanhas'
})

const VoltstationCampaignEdit = () => {
  const { campaignId } = useParams<{ campaignId: string }>()
  const navigate = useNavigate()

  const listPath = useOriginPath('/voltstation/campaign')

  const [hasChanges, setHasChanges] = useState(false)
  const [modalDiscard, setModalDiscard] = useState(false)

  const leave = () => navigate(listPath)

  const handleGoBack = () => (hasChanges ? setModalDiscard(true) : leave())

  const header: ContentHeader = useMemo(
    () => ({ ...editHeader, onGoBack: handleGoBack }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hasChanges]
  )

  const { campaign, loadingCampaign } =
    useServicesGetVoltsCampaignById(campaignId)
  const { putCampaignUpdate, loadingUpdate } = useServicesVoltsCampaignForm()

  const initialValues: IVoltsCampaignFormValues = useMemo(
    () => ({
      id: campaignId ?? '',
      ownerId: campaign?.ownerId ?? '',
      description: campaign?.description ?? '',
      startedAt: campaign?.startedAt ? new Date(campaign.startedAt) : new Date(),
      media: campaign?.currentMedia?.id ?? '',
      devices: campaign?.devices?.map(({ deviceId }) => deviceId) ?? []
    }),
    [campaign, campaignId]
  )

  const handleSubmit = (values: IVoltsCampaignFormValues) => {
    const payload: IVoltsCampaignCreate = {
      ...values,
      id: campaignId,
      startedAt: new Date(values.startedAt).toISOString(),
      devices: values.devices?.length ? values.devices : undefined
    }

    toast
      .promise(putCampaignUpdate(payload), {
        loading: 'Salvando...',
        success: 'Campanha atualizada com sucesso!'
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
            loading={loadingCampaign || loadingUpdate}
            confirmLabel="Salvar"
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

export default VoltstationCampaignEdit
