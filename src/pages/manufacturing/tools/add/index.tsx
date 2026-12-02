import { useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useServicesToolActions } from '../services'
import { FormTool } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const addHeader = childHeader(commonHeaders.manufacturing.tools, {
  title: 'Nova Ferramenta',
  goBack: '/fabricacao/ferramentas',
  crumb: 'Ferramentas'
})

const ToolsAdd = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/fabricacao/ferramentas')
  const [searchParams] = useSearchParams()
  const { postTool, uploadingTool } = useServicesToolActions()

  const formSubmit = (data: FormData) => {
    toast
      .promise(postTool(data), {
        loading: 'Enviando pacote...',
        success: 'Pacote enviado com sucesso!'
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={addHeader}>
      <PageContent>
        <FormTool
          formSubmit={formSubmit}
          loading={uploadingTool}
          onCancel={() => navigate(listPath)}
          initialBoardType={searchParams.get('boardType') ?? undefined}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default ToolsAdd
