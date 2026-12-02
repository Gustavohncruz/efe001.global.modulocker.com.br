import { useInfiniteList, type InfiniteListPage } from '@/hooks/useInfiniteList'
import {
  useDeleteResourceService,
  useFetchAllResourcesService,
  useFetchResourceService,
  useGetAllResourcesService,
  useGetPagesByProfile,
  useGetResourceService,
  useGetRoutesCatalog,
  useGetSystemRolesService,
  usePatchResourceStateService,
  usePostResourceService,
  usePutResourceService,
  useSearchResourcesService
} from '@/services/profiles'
import type { Pagination } from '@/types/common'
import type { IResourceDetail, IResourceFormValues } from '../../types'
import {
  parseTransferFile,
  resolveTransferItem,
  toResourcePayload,
  toRouteKey,
  toTransferFile,
  type TransferCatalog
} from '../transformers'

const CHUNK_SIZE = 500

export interface ImportReport {
  created: string[]
  updated: string[]
  missing: { name: string; items: string[] }[]
  failed: string[]
}

/**
 * @param fetchPage busca um trecho da lista
 * @returns a lista inteira, pedindo trechos até um vir incompleto
 */
const fetchEverything = async <T,>(
  fetchPage: (pagination: Required<Pagination>) => Promise<InfiniteListPage<T>>
) => {
  const items: T[] = []
  for (;;) {
    const { data } = await fetchPage({ offset: items.length, limit: CHUNK_SIZE })
    items.push(...data)
    if (data.length < CHUNK_SIZE) return items
  }
}

const toChecklistPaging = ({
  hasMore,
  loadingMore,
  loadMore
}: Pick<
  ReturnType<typeof useInfiniteList>,
  'hasMore' | 'loadingMore' | 'loadMore'
>) => ({
  hasMore,
  loadingMore,
  onLoadMore: loadMore
})

export const useServicesSearchResources = (params: Record<string, unknown>) => {
  const { data, mutate, isLoading, isValidating } =
    useSearchResourcesService(params)

  return {
    resourcesData: data?.data ?? [],
    resourcesInfo: data?.info,
    searchResources: mutate,
    loadingResources: isLoading,
    refreshingResources: isValidating
  }
}

export const useServicesResourceActions = () => {
  const { mutate: patchResourceState } = usePatchResourceStateService()
  const { mutate: deleteResource } = useDeleteResourceService()

  return { patchResourceState, deleteResource }
}

export const useServicesResourceForm = (resourceId?: string) => {
  const { mutate: getRoutes } = useGetRoutesCatalog()
  const { mutate: getPages } = useGetPagesByProfile()

  const routesList = useInfiniteList((pagination) =>
    getRoutes(undefined, pagination)
  )
  const pagesList = useInfiniteList((pagination) =>
    getPages(undefined, pagination)
  )

  const { data: resource, error: resourceError } =
    useGetResourceService(resourceId)
  const { data: roles, isLoading: loadingRoles } = useGetSystemRolesService()
  const { data: allResources, isLoading: loadingAllResources } =
    useGetAllResourcesService()

  const { mutate: postResource, isLoading: loadingPost } = usePostResourceService()
  const { mutate: putResource, isLoading: loadingPut } = usePutResourceService()

  const saveResource = (values: IResourceFormValues) => {
    const payload = toResourcePayload(values)
    return resourceId ? putResource(resourceId, payload) : postResource(payload)
  }

  return {
    resource,
    loadingResource: !!resourceId && !resource && !resourceError,
    failedResource: !!resourceId && !resource && !!resourceError,
    routes: routesList.items,
    loadingRoutes: routesList.loading,
    pages: pagesList.items,
    loadingPages: pagesList.loading,
    paging: {
      routes: toChecklistPaging(routesList),
      pages: toChecklistPaging(pagesList)
    },
    roles: roles ?? [],
    loadingRoles,
    allResources: allResources?.data ?? [],
    loadingAllResources,
    saveResource,
    savingResource: loadingPost || loadingPut
  }
}

/**
 * @param parentId pai escolhido no formulário; vazio não busca nada
 */
export const useServicesResourceParent = (parentId?: string) => {
  const { data: parent, isLoading: loadingParent } = useGetResourceService(
    parentId || undefined
  )

  return { parent: parentId ? parent : undefined, loadingParent }
}

export const useServicesResourcesTransfer = () => {
  const { mutate: getRoutes } = useGetRoutesCatalog()
  const { mutate: getPages } = useGetPagesByProfile()
  const { mutate: fetchResource } = useFetchResourceService()
  const { mutate: fetchAllResources } = useFetchAllResourcesService()
  const { data: roles } = useGetSystemRolesService()
  const { mutate: postResource } = usePostResourceService()
  const { mutate: putResource } = usePutResourceService()

  /**
   * @param resourceIds resources escolhidos na listagem
   * @returns o arquivo de troca com eles e toda a cadeia que estendem
   */
  const exportResources = async (resourceIds: string[]) => {
    const details = new Map<string, IResourceDetail>()
    const pending = [...resourceIds]

    while (pending.length) {
      const id = pending.shift() as string
      if (details.has(id)) continue

      const detail = await fetchResource(id)
      details.set(id, detail)
      if (detail.parent) pending.push(detail.parent.id)
    }

    return toTransferFile([...details.values()])
  }

  /**
   * @param file arquivo exportado de outro ambiente
   * @returns o que foi criado, atualizado, o que falta no destino e o que o backend recusou
   */
  const importResources = async (file: File): Promise<ImportReport> => {
    const content = parseTransferFile(await file.text())

    const [routes, pages, existing] = await Promise.all([
      fetchEverything((pagination) => getRoutes(undefined, pagination)),
      fetchEverything((pagination) => getPages(undefined, pagination)),
      fetchAllResources()
    ])

    const catalog: TransferCatalog = {
      routes: new Map(routes.map((item) => [toRouteKey(item), item.id])),
      pages: new Map(pages.map((item) => [item.path, item.id])),
      roles: new Map((roles ?? []).map((item) => [item.name, item.id])),
      resources: new Map(existing.data.map((item) => [item.name, item.id]))
    }

    const report: ImportReport = {
      created: [],
      updated: [],
      missing: [],
      failed: []
    }

    for (const item of content.resources) {
      const { name, payload, missing } = resolveTransferItem(item, catalog)
      if (missing.length) report.missing.push({ name, items: missing })

      const currentId = catalog.resources.get(name)

      try {
        const saved = currentId
          ? await putResource(currentId, payload)
          : await postResource(payload)

        catalog.resources.set(name, saved?.id ?? currentId ?? '')
        ;(currentId ? report.updated : report.created).push(name)
      } catch {
        report.failed.push(name)
      }
    }

    return report
  }

  return { exportResources, importResources, rolesReady: !!roles }
}
