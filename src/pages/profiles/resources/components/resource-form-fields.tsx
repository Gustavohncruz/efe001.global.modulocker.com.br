import { useMemo } from 'react'
import { useFormikContext } from 'formik'
import { IconListCheck, IconPuzzle } from '@tabler/icons-react'
import { FormTitle, Input, Select } from '@/components/form'
import { PermissionChecklist, type ChecklistOption } from '../../components'
import type {
  IResourceDetail,
  IResourceFormValues,
  IResourceRoute,
  IResourceSummary,
  IProfilePage,
  ISystemRole
} from '../../types'
import { useServicesResourceParent } from '../services'
import { blockedParentIds, toInheritedItems } from '../transformers'
import { UiSettingsFields } from './ui-settings-fields'

type ListKey = 'routes' | 'pages' | 'roles'

type PagedKey = Exclude<ListKey, 'roles'>

interface ChecklistPaging {
  hasMore: boolean
  loadingMore: boolean
  onLoadMore: () => void
}

interface ResourceFormFieldsProps {
  resourceId?: string
  resource?: IResourceDetail
  allResources: IResourceSummary[]
  routes: IResourceRoute[]
  pages: IProfilePage[]
  roles: ISystemRole[]
  loading: Record<ListKey | 'resources', boolean>
  paging: Record<PagedKey, ChecklistPaging>
}

/**
 * @param items opções da lista
 * @param inherited itens herdados, com o resource de origem
 * @param toLabel rótulo de cada item
 * @returns opções do checklist, com a origem dos itens herdados
 */
const toOptions = <T extends { id: string }>(
  items: T[],
  inherited: { id: string; from: { name: string } }[],
  toLabel: (item: T) => Pick<ChecklistOption, 'label' | 'description' | 'removed'>
): ChecklistOption[] => {
  const from = new Map(inherited.map((item) => [item.id, item.from.name]))

  return items.map((item) => ({
    value: item.id,
    ...toLabel(item),
    inheritedFrom: from.get(item.id)
  }))
}

/**
 * @param catalog rotas do catálogo
 * @param kept rotas próprias e herdadas do resource; as removidas entram para poderem ser desmarcadas
 * @returns as rotas removidas do resource seguidas das rotas vigentes do catálogo
 */
const withKeptRemoved = (catalog: IResourceRoute[], kept: IResourceRoute[]) => [
  ...new Map(
    kept.filter(({ removed }) => removed).map((route) => [route.id, route])
  ).values(),
  ...catalog.filter(({ removed }) => !removed)
]

const ResourceFormFields = ({
  resourceId,
  resource,
  allResources,
  routes,
  pages,
  roles,
  loading,
  paging
}: ResourceFormFieldsProps) => {
  const { values, setFieldValue } = useFormikContext<IResourceFormValues>()

  const parentOptions = useMemo(() => {
    const blocked = blockedParentIds(allResources, resourceId)
    return [
      { value: '', label: 'Nenhum' },
      ...allResources
        .filter((item) => !blocked.has(item.id))
        .map((item) => ({
          value: item.id,
          label: item.name,
          description:
            item.state === 'active'
              ? item.description
              : `${item.description} (inativo)`
        }))
    ]
  }, [allResources, resourceId])

  const sameParent = !!resource && (resource.parent?.id ?? '') === values.parentId

  const { parent, loadingParent } = useServicesResourceParent(
    sameParent ? undefined : values.parentId
  )

  const inherited = useMemo(
    () =>
      sameParent && resource ? resource.inherited : toInheritedItems(parent),
    [sameParent, resource, parent]
  )

  const options = useMemo(
    () => ({
      routes: toOptions(
        withKeptRemoved(routes, [...(resource?.routes ?? []), ...inherited.routes]),
        inherited.routes,
        (item) => ({
          label: `${item.service} · ${item.method} ${item.path}`,
          removed: item.removed
        })
      ),
      pages: toOptions(pages, inherited.pages, (item) => ({
        label: item.path,
        description: item.name
      })),
      roles: toOptions(roles, inherited.roles, (item) => ({
        label: item.name,
        description: item.description
      }))
    }),
    [routes, resource, pages, roles, inherited]
  )

  const toggle = (key: ListKey) => (id: string) =>
    setFieldValue(
      key,
      values[key].includes(id)
        ? values[key].filter((item) => item !== id)
        : [...values[key], id]
    )

  return (
    <>
      <FormTitle title="Resource" icon={<IconPuzzle size={20} />} />
      <Input name="name" label="Nome" placeholder="Ex.: ManageModulocker" required />
      <Input name="description" label="Descrição" required />
      <Select
        name="parentId"
        label="Estende"
        options={parentOptions}
        searchable
        loading={loading.resources}
      />
      <FormTitle title="Itens do resource" icon={<IconListCheck size={20} />} />
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 xl:col-span-4">
          <PermissionChecklist
            title="Rotas"
            describedItems={false}
            options={options.routes}
            selected={values.routes}
            onToggle={toggle('routes')}
            loading={loading.routes || loadingParent}
            {...paging.routes}
          />
        </div>
        <div className="col-span-12 xl:col-span-4">
          <PermissionChecklist
            title="Páginas"
            options={options.pages}
            selected={values.pages}
            onToggle={toggle('pages')}
            loading={loading.pages || loadingParent}
            {...paging.pages}
          />
        </div>
        <div className="col-span-12 xl:col-span-4">
          <PermissionChecklist
            title="Roles"
            options={options.roles}
            selected={values.roles}
            onToggle={toggle('roles')}
            loading={loading.roles || loadingParent}
          />
        </div>
      </div>
      <UiSettingsFields />
    </>
  )
}

export { ResourceFormFields }
