import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useLoginStore } from '@/store'
import { FormLocal } from '../components'
import { useLocalFormService } from '../services'
import { toLocalFormValues, toLocalPayload } from '../transformers'
import type { LocalFormValues } from '../types'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const addHeader: ContentHeader = childHeader(commonHeaders.selfStorage.locals, {
  title: 'Incluir Local',
  goBack: '/guarda-volumes/locals'
})

const initialValues = toLocalFormValues()

const GuardaVolumesLocalsAdd = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/guarda-volumes/locals')
  const { postLocation, savingLocal } = useLocalFormService()

  const isBackoffice = useLoginStore().currentAccount?.type === 'backoffice'

  const handleSubmit = (values: LocalFormValues) => {
    toast
      .promise(postLocation(toLocalPayload(values)), {
        loading: 'Salvando...',
        success: 'Local adicionado com sucesso!',
        error: 'Erro ao adicionar local.',
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={addHeader}>
      <PageContent>
        <FormLocal
          initialValues={initialValues}
          onSubmit={handleSubmit}
          loading={savingLocal}
          showOwner={isBackoffice}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default GuardaVolumesLocalsAdd
