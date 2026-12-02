import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { commonHeaders } from '@/helpers/headers'
import { NotFoundContent } from '../components'

const NotFoundError = () => (
  <ContentWrapper contentHeader={commonHeaders.errors.notFound}>
    <PageContent>
      <NotFoundContent />
    </PageContent>
  </ContentWrapper>
)

export default NotFoundError
