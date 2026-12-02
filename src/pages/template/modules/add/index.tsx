import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { LockerManager } from '../components/locker-manager'
import { childHeader, commonHeaders } from '@/helpers/headers'

const modulesAddHeader = childHeader(commonHeaders.template.modules, {
  title: 'Incluir Módulo',
  goBack: '/template/modules'
})

const TemplateModulesAdd = () => (
  <ContentWrapper contentHeader={modulesAddHeader}>
    <PageContent>
      <div className="flex justify-center w-full lg:w-5/6 self-center">
        <LockerManager />
      </div>
    </PageContent>
  </ContentWrapper>
)

export default TemplateModulesAdd
