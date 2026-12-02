import { ContentWrapper } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { PROFILES_PATH, ProfileForm } from '../components'

const profilesAddHeader = childHeader(commonHeaders.profiles.profiles, {
  title: 'Incluir perfil',
  goBack: PROFILES_PATH
})

const ProfilesAddProfile = () => (
  <ContentWrapper contentHeader={profilesAddHeader}>
    <ProfileForm />
  </ContentWrapper>
)

export default ProfilesAddProfile
