import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { SetManager } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'

const setAddHeader = childHeader(commonHeaders.template.set, {
  title: 'Incluir Set',
  goBack: '/template/set',
  crumb: 'Set'
})

const TemplateSetAdd = () => (
  <ContentWrapper contentHeader={setAddHeader}>
    <PageContent>
      <div className="flex justify-center w-full self-center">
        <SetManager />
      </div>
    </PageContent>
  </ContentWrapper>
)

export default TemplateSetAdd
