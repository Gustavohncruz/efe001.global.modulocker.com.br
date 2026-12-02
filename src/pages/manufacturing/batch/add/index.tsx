import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { CreateBatchPayload } from '../../types'
import { useServicesBatchActions } from '../services'
import { FormBatch } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const addHeader = childHeader(commonHeaders.manufacturing.batch, {
  title: 'Novo Lote',
  goBack: '/fabricacao/lotes',
  crumb: 'Lotes'
})

const BatchAdd = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/fabricacao/lotes')
  const { postBatchCreate, creating } = useServicesBatchActions()

  const formSubmit = (payload: CreateBatchPayload) => {
    toast
      .promise(postBatchCreate(payload), {
        loading: 'Criando lote...',
        success: 'Lote criado com sucesso!'
      })
      .then((batch) => {
        if (batch?.id) {
          navigate(`/fabricacao/lotes/${batch.id}`, {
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
        <FormBatch
          formSubmit={formSubmit}
          loading={creating}
          onCancel={() => navigate(listPath)}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default BatchAdd
