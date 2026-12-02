import { useParams } from 'react-router-dom'
import { ContentWrapper } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { RESOURCES_PATH, ResourceForm } from '../components'

const resourcesEditHeader = childHeader(commonHeaders.profiles.resources, {
  title: 'Editar resource',
  goBack: RESOURCES_PATH
})

const ProfilesEditResource = () => {
  const { resourceId } = useParams<{ resourceId: string }>()

  return (
    <ContentWrapper contentHeader={resourcesEditHeader}>
      <ResourceForm resourceId={resourceId} />
    </ContentWrapper>
  )
}

export default ProfilesEditResource
