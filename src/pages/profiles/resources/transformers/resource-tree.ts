import type { IResourceDetail, IResourceSummary } from '../../types'

/**
 * @param resources todos os resources, com o pai de cada um
 * @param resourceId o resource em edição; ausente na criação
 * @returns ids que não podem ser escolhidos como pai: o próprio e quem o estende, direta ou indiretamente
 */
export const blockedParentIds = (
  resources: Pick<IResourceSummary, 'id' | 'parent'>[],
  resourceId?: string
): Set<string> => {
  const blocked = new Set<string>()
  if (!resourceId) return blocked

  blocked.add(resourceId)

  let grew = true
  while (grew) {
    grew = false
    for (const resource of resources) {
      if (
        !blocked.has(resource.id) &&
        resource.parent &&
        blocked.has(resource.parent.id)
      ) {
        blocked.add(resource.id)
        grew = true
      }
    }
  }

  return blocked
}

/**
 * @param parent detalhe do resource escolhido como pai; ausente quando não há pai
 * @returns o que o filho herda: o que o pai já herda e os itens próprios dele, com a origem de cada um
 */
export const toInheritedItems = (
  parent?: IResourceDetail
): IResourceDetail['inherited'] => {
  if (!parent) return { routes: [], pages: [], roles: [] }

  const from = { id: parent.id, name: parent.name }

  return {
    routes: [
      ...parent.inherited.routes,
      ...parent.routes.map((item) => ({ ...item, from }))
    ],
    pages: [
      ...parent.inherited.pages,
      ...parent.pages.map((item) => ({ ...item, from }))
    ],
    roles: [
      ...parent.inherited.roles,
      ...parent.roles.map((item) => ({ ...item, from }))
    ]
  }
}
