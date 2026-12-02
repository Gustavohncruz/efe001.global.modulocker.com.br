import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import type { ISettingTemplatePayload } from '@/pages/condominiums/types'
import { FormSettingsTemplate } from '../components'
import { useServicesPostSettingsTemplate } from '../services'

const LIST_PATH = '/condominiums/draftsettings'

const header = childHeader(commonHeaders.condominiums.draftSettings, {
  title: 'Incluir Template de Configuração',
  goBack: LIST_PATH,
  extraCrumbs: ['Incluir']
})

const initialValues: ISettingTemplatePayload = {
  deviceType: 'MlCondominiums',
  key: '',
  type: 'Text',
  defaultValue: '',
  description: '',
  frontendEditable: true,
  deviceEditable: true,
  isSecret: false,
  options: []
}

const CondoSettingsTemplateAdd = () => {
  const navigate = useNavigate()
  const listPath = useOriginPath(LIST_PATH)
  const { postSettingsTemplate, savingSettingsTemplate } =
    useServicesPostSettingsTemplate()

  const handleSubmit = (values: ISettingTemplatePayload) => {
    toast
      .promise(postSettingsTemplate(values), {
        loading: 'Salvando...',
        success: 'Template de configuração adicionado com sucesso!'
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <FormSettingsTemplate
          initialValues={initialValues}
          onSubmit={handleSubmit}
          onCancel={() => navigate(listPath)}
          loading={savingSettingsTemplate}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default CondoSettingsTemplateAdd
