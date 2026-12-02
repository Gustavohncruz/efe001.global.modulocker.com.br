import { useMemo, type ComponentProps } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { useFormikContext } from 'formik'
import { IconPuzzle, IconUserScan } from '@tabler/icons-react'
import { FormWrapper, PageContent } from '@/components/wrappers-view'
import { FormTitle, Input, Select } from '@/components/form'
import { ACCOUNT_TYPES } from '@/constants'
import { useOriginPath } from '@/hooks/useOriginPath'
import { notifyConflict, PermissionChecklist } from '../../components'
import type {
  IProfileFormValues,
  IProfileWithResources,
  IResourceSummary
} from '../../types'
import { profileSchema } from '../schema'
import { useServicesProfileForm } from '../services'
import { ProfileFormSkeleton } from './profile-form-skeleton'

export const PROFILES_PATH = '/profile/profile'

const ACCOUNT_TYPE_OPTIONS = ACCOUNT_TYPES.map((type) => ({
  label: type.toUpperCase(),
  value: type
}))

/**
 * @param profile perfil carregado; ausente na criação
 * @returns valores iniciais do formulário
 */
const toFormValues = (profile?: IProfileWithResources): IProfileFormValues => ({
  name: profile?.name ?? '',
  accountType: profile?.type ?? '',
  description: profile?.description ?? '',
  resources: profile?.resources.map((resource) => resource.id) ?? []
})

const ProfileFormFields = ({
  resources,
  loadingResources,
  resourcesPaging
}: {
  resources: IResourceSummary[]
  loadingResources: boolean
  resourcesPaging: Pick<
    ComponentProps<typeof PermissionChecklist>,
    'hasMore' | 'loadingMore' | 'onLoadMore'
  >
}) => {
  const { values, setFieldValue } = useFormikContext<IProfileFormValues>()

  const options = useMemo(
    () =>
      resources.map((resource) => ({
        value: resource.id,
        label: resource.name,
        description:
          resource.state === 'active'
            ? resource.description
            : `${resource.description} (inativo)`
      })),
    [resources]
  )

  const toggle = (id: string) =>
    setFieldValue(
      'resources',
      values.resources.includes(id)
        ? values.resources.filter((item) => item !== id)
        : [...values.resources, id]
    )

  return (
    <>
      <FormTitle title="Perfil" icon={<IconUserScan size={20} />} />
      <Input name="name" label="Perfil" placeholder="Digite o nome do perfil" required />
      <Select name="accountType" label="Tipo" options={ACCOUNT_TYPE_OPTIONS} required />
      <Input name="description" label="Descrição" placeholder="Digite a descrição" required />
      <FormTitle title="Resources do perfil" icon={<IconPuzzle size={20} />} />
      <PermissionChecklist
        title="Resources"
        options={options}
        selected={values.resources}
        onToggle={toggle}
        loading={loadingResources}
        {...resourcesPaging}
      />
    </>
  )
}

interface ProfileFormProps {
  profileId?: string
}

const ProfileForm = ({ profileId }: ProfileFormProps) => {
  const navigate = useNavigate()
  const listPath = useOriginPath(PROFILES_PATH)

  const {
    profile,
    loadingProfile,
    resources,
    loadingResources,
    resourcesPaging,
    saveProfile
  } = useServicesProfileForm(profileId)

  const initialValues = useMemo(() => toFormValues(profile), [profile])

  const onSubmit = (values: IProfileFormValues) =>
    toast
      .promise(saveProfile(values), {
        loading: 'Salvando perfil...',
        success: (result) =>
          result.status === 'saved'
            ? 'Perfil salvo!'
            : 'Perfil criado. Marque os resources na edição dele.'
      })
      .then((result) => {
        if (result.status === 'saved' || !result.profileId)
          return navigate(listPath)

        notifyConflict(result.error)
        navigate(`${PROFILES_PATH}/${result.profileId}`, {
          replace: true,
          state: { from: listPath }
        })
      })
      .catch(notifyConflict)

  if (loadingProfile)
    return (
      <PageContent>
        <ProfileFormSkeleton />
      </PageContent>
    )

  return (
    <PageContent>
      <FormWrapper<IProfileFormValues>
        enableReinitialize
        initialValues={initialValues}
        validationSchema={profileSchema}
        onSubmit={onSubmit}
        onCancel={() => navigate(listPath)}
      >
        <ProfileFormFields
          resources={resources}
          loadingResources={loadingResources}
          resourcesPaging={resourcesPaging}
        />
      </FormWrapper>
    </PageContent>
  )
}

export { ProfileForm }
