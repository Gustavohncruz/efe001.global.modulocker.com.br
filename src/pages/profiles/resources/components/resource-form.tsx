import { useMemo } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { PageContent, FormWrapper } from '@/components/wrappers-view'
import { EmptyState } from '@/components/common'
import { toUiSettings } from '@/helpers/ui-settings'
import { useOriginPath } from '@/hooks/useOriginPath'
import { notifyConflict } from '../../components'
import type { IResourceDetail, IResourceFormValues } from '../../types'
import { resourceSchema } from '../schema'
import { useServicesResourceForm } from '../services'
import { ResourceFormFields } from './resource-form-fields'
import { ResourceFormSkeleton } from './resource-form-skeleton'

export const RESOURCES_PATH = '/profile/resources'

/**
 * @param resource resource carregado; ausente na criação
 * @returns valores iniciais do formulário, com os itens próprios marcados
 */
const toFormValues = (resource?: IResourceDetail): IResourceFormValues => ({
  name: resource?.name ?? '',
  description: resource?.description ?? '',
  parentId: resource?.parent?.id ?? '',
  routes: resource?.routes.map((item) => item.id) ?? [],
  pages: resource?.pages.map((item) => item.id) ?? [],
  roles: resource?.roles.map((item) => item.id) ?? [],
  uiSettings: toUiSettings(resource?.uiSettings)
})

interface ResourceFormProps {
  resourceId?: string
}

const ResourceForm = ({ resourceId }: ResourceFormProps) => {
  const navigate = useNavigate()
  const listPath = useOriginPath(RESOURCES_PATH)

  const {
    resource,
    loadingResource,
    failedResource,
    routes,
    loadingRoutes,
    pages,
    loadingPages,
    paging,
    roles,
    loadingRoles,
    allResources,
    loadingAllResources,
    saveResource,
    savingResource
  } = useServicesResourceForm(resourceId)

  const initialValues = useMemo(() => toFormValues(resource), [resource])

  const onSubmit = (values: IResourceFormValues) =>
    toast
      .promise(saveResource(values), {
        loading: 'Salvando resource...',
        success: 'Resource salvo!'
      })
      .then(() => navigate(listPath))
      .catch(notifyConflict)

  if (loadingResource)
    return (
      <PageContent>
        <ResourceFormSkeleton />
      </PageContent>
    )

  if (failedResource)
    return (
      <PageContent>
        <EmptyState message="Não foi possível carregar o resource" />
      </PageContent>
    )

  return (
    <PageContent>
      <FormWrapper<IResourceFormValues>
        enableReinitialize
        initialValues={initialValues}
        validationSchema={resourceSchema}
        onSubmit={onSubmit}
        onCancel={() => navigate(listPath)}
        loading={savingResource}
      >
        <ResourceFormFields
          resourceId={resourceId}
          resource={resource}
          allResources={allResources}
          routes={routes}
          pages={pages}
          roles={roles}
          loading={{
            routes: loadingRoutes,
            pages: loadingPages,
            roles: loadingRoles,
            resources: loadingAllResources
          }}
          paging={paging}
        />
      </FormWrapper>
    </PageContent>
  )
}

export { ResourceForm }
