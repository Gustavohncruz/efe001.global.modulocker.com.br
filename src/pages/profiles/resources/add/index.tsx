import { ContentWrapper } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { RESOURCES_PATH, ResourceForm } from '../components'

const resourcesAddHeader = childHeader(commonHeaders.profiles.resources, {
  title: 'Incluir resource',
  goBack: RESOURCES_PATH
})

const ProfilesAddResource = () => (
  <ContentWrapper contentHeader={resourcesAddHeader}>
    <ResourceForm />
  </ContentWrapper>
)

export default ProfilesAddResource
