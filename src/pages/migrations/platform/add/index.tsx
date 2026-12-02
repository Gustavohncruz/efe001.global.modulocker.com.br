import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { CreatePlatformMigrationPayload } from '../../types'
import { useServicesPlatformMigrationActions } from '../services'
import { FormMigration } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const addHeader = childHeader(commonHeaders.migrations.platform, {
  title: 'Nova Migração',
  goBack: '/migrations/platform'
})

const PlatformMigrationAdd = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/migrations/platform')
  const { postPlatformMigrationCreate, creating } =
    useServicesPlatformMigrationActions()

  const formSubmit = (payload: CreatePlatformMigrationPayload) => {
    toast
      .promise(postPlatformMigrationCreate(payload), {
        loading: 'Criando migração...',
        success: 'Migração criada com sucesso!'
      })
      // O POST devolve a campanha já serializada — o operador cai direto na
      // tela onde o progresso começa a andar.
      .then((migration) => {
        if (migration?.id) {
          navigate(`/migrations/platform/${migration.id}`, {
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
        <FormMigration
          formSubmit={formSubmit}
          loading={creating}
          onCancel={() => navigate(listPath)}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default PlatformMigrationAdd
