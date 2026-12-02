import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { CreateCampaignPayload } from '../../types'
import { useServicesCampaignActions } from '../services'
import { FormCampaign } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const addHeader = childHeader(commonHeaders.manufacturing.batchUpdate, {
  title: 'Nova Campanha',
  goBack: '/fabricacao/atualizacao-em-lote'
})

const BatchUpdateAdd = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/fabricacao/atualizacao-em-lote')
  const { postCampaignCreate, creating } = useServicesCampaignActions()

  const formSubmit = (payload: CreateCampaignPayload) => {
    toast
      .promise(postCampaignCreate(payload), {
        loading: 'Criando campanha...',
        success: 'Campanha criada com sucesso!'
      })
      .then((campaign) => {
        if (campaign?.id) {
          navigate(`/fabricacao/atualizacao-em-lote/${campaign.id}`, {
            state: { from: listPath }
          })
        } else {
          navigate(listPath)
        }
      })
  }

  return (
    <ContentWrapper contentHeader={addHeader}>
      <PageContent>
        <FormCampaign
          formSubmit={formSubmit}
          loading={creating}
          onCancel={() => navigate(listPath)}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default BatchUpdateAdd
