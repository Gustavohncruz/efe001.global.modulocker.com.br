import type {
  IResourceDetail,
  IResourcePayload,
  IResourceRoute,
  IResourcesTransferFile,
  IResourceTransferItem
} from '../../types'

export interface TransferCatalog {
  routes: Map<string, string>
  pages: Map<string, string>
  roles: Map<string, string>
  resources: Map<string, string>
}

export interface ResolvedTransferItem {
  name: string
  payload: IResourcePayload
  missing: string[]
}

/**
 * @param items resources do arquivo, em qualquer ordem
 * @returns os mesmos itens com cada pai antes dos filhos; pai fora do arquivo não altera a ordem
 */
export const orderParentsFirst = (
  items: IResourceTransferItem[]
): IResourceTransferItem[] => {
  const byName = new Map(items.map((item) => [item.name, item]))
  const ordered: IResourceTransferItem[] = []
  const visited = new Set<string>()

  const visit = (item: IResourceTransferItem, path: Set<string>) => {
    if (visited.has(item.name) || path.has(item.name)) return
    path.add(item.name)

    const parent = item.parent ? byName.get(item.parent) : undefined
    if (parent) visit(parent, path)

    visited.add(item.name)
    ordered.push(item)
  }

  items.forEach((item) => visit(item, new Set()))

  return ordered
}

/**
 * @param route rota do registro
 * @returns a chave natural da rota, `serviço MÉTODO path`
 */
export const toRouteKey = ({
  service,
  method,
  path
}: Pick<IResourceRoute, 'service' | 'method' | 'path'>) =>
  `${service} ${method} ${path}`

/**
 * @param details resources escolhidos e toda a cadeia que eles estendem, já carregados
 * @returns o arquivo de troca, só com os itens próprios de cada resource e por chave natural
 */
export const toTransferFile = (
  details: IResourceDetail[]
): IResourcesTransferFile => ({
  version: 1,
  resources: orderParentsFirst(
    details.map((detail) => ({
      name: detail.name,
      description: detail.description,
      parent: detail.parent?.name ?? null,
      routes: detail.routes.map(toRouteKey),
      pages: detail.pages.map((page) => page.path),
      roles: detail.roles.map((role) => role.name),
      uiSettings: detail.uiSettings ?? null
    }))
  )
})

const isStringList = (value: unknown) =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')

const isTransferItem = (item: unknown): item is IResourceTransferItem => {
  if (typeof item !== 'object' || item === null) return false
  const value = item as Record<string, unknown>

  return (
    typeof value.name === 'string' &&
    !!value.name &&
    typeof value.description === 'string' &&
    (value.parent === null || typeof value.parent === 'string') &&
    isStringList(value.routes) &&
    isStringList(value.pages) &&
    isStringList(value.roles) &&
    (value.uiSettings === null ||
      (typeof value.uiSettings === 'object' && !Array.isArray(value.uiSettings)))
  )
}

/**
 * @param content texto do arquivo importado
 * @returns o arquivo validado; lança quando não é JSON ou não tem o formato de troca
 */
export const parseTransferFile = (content: string): IResourcesTransferFile => {
  const data = JSON.parse(content) as Record<string, unknown>

  if (
    data?.version !== 1 ||
    !Array.isArray(data.resources) ||
    !data.resources.every(isTransferItem)
  ) {
    throw new Error('Arquivo de resources inválido')
  }

  return data as unknown as IResourcesTransferFile
}

const resolveKeys = (
  keys: string[],
  catalog: Map<string, string>,
  label: string,
  missing: string[]
) =>
  keys.flatMap((key) => {
    const id = catalog.get(key)
    if (!id) missing.push(`${label} ${key}`)
    return id ? [id] : []
  })

/**
 * @param item resource do arquivo
 * @param catalog o que existe no destino, por chave natural; `resources` já inclui os pais importados antes
 * @returns o payload com os ids do destino e o que não existe nele
 */
export const resolveTransferItem = (
  item: IResourceTransferItem,
  catalog: TransferCatalog
): ResolvedTransferItem => {
  const missing: string[] = []

  const parentId = item.parent ? catalog.resources.get(item.parent) : undefined
  if (item.parent && !parentId) missing.push(`resource pai ${item.parent}`)

  return {
    name: item.name,
    missing,
    payload: {
      name: item.name,
      description: item.description,
      parentId: parentId ?? null,
      routes: resolveKeys(item.routes, catalog.routes, 'rota', missing),
      pages: resolveKeys(item.pages, catalog.pages, 'página', missing),
      roles: resolveKeys(item.roles, catalog.roles, 'role', missing),
      uiSettings: item.uiSettings
    }
  }
}

/**
 * @param payload conteúdo do arquivo
 * @param fileName nome do arquivo baixado
 */
export const downloadJson = (payload: unknown, fileName: string) => {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json'
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
