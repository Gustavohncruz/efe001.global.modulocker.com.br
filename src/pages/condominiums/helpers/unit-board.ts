import type { ICondominiumKindUnit, IUnitKindValueNode } from '../types'

/** Nó da hierarquia do condomínio no quadro. A raiz é o próprio condomínio. */
export interface BoardNode {
  id: string
  value: string
  /** Nome do nível no cadastro (ex.: Bloco, Torre). */
  kind: string
  depth: number
  order: number
  parent?: BoardNode
  children: BoardNode[]
  leafCount: number
  /** Presente no nó cujos filhos são as unidades: o grupo do último nível. */
  group?: { kind: string; values: string[] }
}

export interface BoardTree {
  root: BoardNode
  byId: Map<string, BoardNode>
  total: number
  /** Condomínio de um nível só: não há o que dividir entre modulockers. */
  flat: boolean
}

const kindLabel = (kind?: ICondominiumKindUnit) =>
  kind?.complementKind?.value || kind?.value || ''

export const buildTree = (
  condoName: string,
  roots: IUnitKindValueNode[],
  kinds: ICondominiumKindUnit[]
): BoardTree => {
  const kindById = new Map(kinds.map((kind) => [kind.id, kind]))
  const byId = new Map<string, BoardNode>()

  const root: BoardNode = {
    id: '',
    value: condoName,
    kind: 'Condomínio',
    depth: 0,
    order: 0,
    children: [],
    leafCount: 0
  }

  const walk = (items: IUnitKindValueNode[], parent: BoardNode) => {
    for (const item of items) {
      const node: BoardNode = {
        id: item.id,
        value: item.value,
        kind: kindLabel(kindById.get(item.unitKindId)),
        depth: parent.depth + 1,
        order: byId.size + 1,
        parent,
        children: [],
        leafCount: 0
      }
      byId.set(node.id, node)
      parent.children.push(node)
      walk(item.items ?? [], node)
    }
  }
  walk(roots, root)

  const count = (node: BoardNode): number => {
    node.leafCount = node.children.length
      ? node.children.reduce((sum, child) => sum + count(child), 0)
      : 1
    if (
      node.children.length &&
      node.children.every((child) => child.children.length === 0)
    ) {
      node.group = {
        kind: node.children[0].kind,
        values: node.children.map((child) => child.value)
      }
    }
    return node.leafCount
  }
  count(root)

  return {
    root,
    byId,
    total: root.children.length ? root.leafCount : 0,
    flat: !!root.group
  }
}

export const plural = (word: string) => {
  const upper = word.toUpperCase()
  if (/[AEIOU]$/.test(upper)) return `${upper}S`
  if (/L$/.test(upper)) return `${upper.slice(0, -1)}IS`
  if (/M$/.test(upper)) return `${upper.slice(0, -1)}NS`
  if (/[RZS]$/.test(upper)) return `${upper}ES`
  return `${upper}S`
}

const leafKind = (node: BoardNode): string => {
  let current = node
  while (current.children.length) current = current.children[0]
  return current.kind
}

/** "Torre 1 › Bloco A" — os dois últimos níveis acima do nó, sem o condomínio. */
export const pathLabel = (node: BoardNode) => {
  const parts: string[] = []
  for (let p: BoardNode | undefined = node; p?.parent; p = p.parent) {
    parts.unshift(`${p.kind} ${p.value}`.trim())
  }
  return parts.slice(-2).join(' › ')
}

/** "32 apartamentos" */
export const unitsLabel = (node: BoardNode) => {
  const kind = (node.group?.kind ?? leafKind(node)).toLowerCase()
  return `${node.leafCount} ${node.leafCount === 1 ? kind : plural(kind).toLowerCase()}`
}

export const isUnder = (node: BoardNode, id: string) => {
  for (let p: BoardNode | undefined = node; p; p = p.parent) {
    if (p.id === id) return true
  }
  return false
}

/** O modulocker com esses vínculos atende o nó? Sem vínculo, atende tudo. */
export const covers = (links: string[], node: BoardNode) =>
  links.length === 0 || links.some((id) => isUnder(node, id))

export const coveredCount = (links: string[], tree: BoardTree) =>
  links.length === 0
    ? tree.total
    : links.reduce((sum, id) => sum + (tree.byId.get(id)?.leafCount ?? 0), 0)

export type LinkResult =
  | { kind: 'added'; links: string[]; absorbed: BoardNode[] }
  | { kind: 'already' }
  | { kind: 'covered'; by: BoardNode }

/**
 * Vincula o nó ao modulocker. Nó já atendido por um ancestral vinculado não
 * muda nada; nó acima de vínculos existentes os substitui.
 */
export const linkNode = (
  links: string[],
  node: BoardNode,
  tree: BoardTree
): LinkResult => {
  if (links.includes(node.id)) return { kind: 'already' }

  for (let p = node.parent; p; p = p.parent) {
    if (links.includes(p.id)) return { kind: 'covered', by: p }
  }

  const absorbed = links
    .map((id) => tree.byId.get(id))
    .filter((linked): linked is BoardNode => !!linked && isUnder(linked, node.id))

  return {
    kind: 'added',
    links: [...links.filter((id) => !absorbed.some((a) => a.id === id)), node.id],
    absorbed
  }
}

/** Grupos de unidades que nenhum modulocker atende. */
export const uncoveredGroups = (
  tree: BoardTree,
  allLinks: string[][]
): BoardNode[] => {
  if (allLinks.length === 0 || allLinks.some((links) => links.length === 0)) {
    return []
  }
  const out: BoardNode[] = []
  const walk = (node: BoardNode) => {
    if (node.group) {
      if (!allLinks.some((links) => covers(links, node))) out.push(node)
      return
    }
    node.children.forEach(walk)
  }
  walk(tree.root)
  return out
}

export const sameLinks = (a: string[] = [], b: string[] = []) =>
  [...a].sort().join() === [...b].sort().join()
