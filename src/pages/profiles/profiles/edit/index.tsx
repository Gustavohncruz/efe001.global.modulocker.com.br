import { useParams } from 'react-router-dom'
import { ContentWrapper } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { PROFILES_PATH, ProfileForm } from '../components'

const profilesEditHeader = childHeader(commonHeaders.profiles.profiles, {
  title: 'Editar perfil',
  goBack: PROFILES_PATH
})

const ProfilesEditProfile = () => {
  const { profileId } = useParams<{ profileId: string }>()

  return (
    <ContentWrapper contentHeader={profilesEditHeader}>
      <ProfileForm profileId={profileId} />
    </ContentWrapper>
  )
}

export default ProfilesEditProfile
