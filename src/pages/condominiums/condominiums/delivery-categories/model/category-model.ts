import type { Theme } from '@/theme'
import type { BoardNode, BoardTree } from '@/pages/condominiums/helpers'
import { isUnder, plural } from '@/pages/condominiums/helpers'
import type { IDeliveryCategory, IDeliveryCategoryItem, LifeState } from '../../../types'

export interface CategoryDraft {
  state: LifeState
  kindValueIds: string[]
  serialNumbers: string[]
}

export type Drafts = Record<string, CategoryDraft>

export const toDrafts = (categories: IDeliveryCategory[]): Drafts =>
  Object.fromEntries(
    categories.map((category) => [
      category.id,
      {
        state: category.state,
        kindValueIds: category.kindValueIds,
        serialNumbers: category.serialNumbers
      }
    ])
  )

const sameIds = (a: string[] = [], b: string[] = []) =>
  [...a].sort().join() === [...b].sort().join()

export const sameDraft = (a?: CategoryDraft, b?: CategoryDraft) =>
  !!a && !!b && a.state === b.state && sameIds(a.kindValueIds, b.kindValueIds) &&
  sameIds(a.serialNumbers, b.serialNumbers)

export const changedIds = (saved: Drafts, drafts: Drafts) =>
  Object.keys(drafts).filter((id) => !sameDraft(saved[id], drafts[id]))

export const toPayload = (
  categories: IDeliveryCategory[],
  drafts: Drafts,
  ids: string[]
): IDeliveryCategoryItem[] =>
  categories
    .filter((category) => ids.includes(category.id))
    .map((category) => ({
      id: category.id,
      name: category.name,
      referenceKind: category.referenceKind,
      policyId: category.policyId,
      ...drafts[category.id]
    }))

export const ownerOf = (node: BoardNode, drafts: Drafts): string | null => {
  for (let p: BoardNode | undefined = node; p; p = p.parent) {
    for (const [id, draft] of Object.entries(drafts)) {
      if (draft.state === 'active' && draft.kindValueIds.includes(p.id)) return id
    }
  }
  return null
}

const carveOut = (links: string[], node: BoardNode, tree: BoardTree): string[] => {
  const kept = links.filter((id) => {
    const linked = tree.byId.get(id)
    return !linked || !isUnder(linked, node.id)
  })

  const path: BoardNode[] = []
  for (let p = node.parent; p; p = p.parent) path.unshift(p)
  const ancestor = path.find((p) => kept.includes(p.id))
  if (!ancestor) return kept

  const out = kept.filter((id) => id !== ancestor.id)
  const below = path.slice(path.indexOf(ancestor)).concat(node)
  for (let i = 0; i < below.length - 1; i++) {
    const next = below[i + 1]
    out.push(...below[i].children.filter((child) => child.id !== next.id).map((child) => child.id))
  }
  return out
}

export type AssignResult =
  | { kind: 'assigned'; drafts: Drafts; moved: number }
  | { kind: 'already' }

export const assignNodes = (
  drafts: Drafts,
  categoryId: string,
  nodeIds: string[],
  tree: BoardTree
): AssignResult => {
  const nodes = nodeIds
    .map((id) => tree.byId.get(id))
    .filter((node): node is BoardNode => !!node && !!node.parent)
    .sort((a, b) => a.depth - b.depth)

  let next = { ...drafts }
  let moved = 0
  let changed = false

  for (const node of nodes) {
    const owner = ownerOf(node, next)
    if (owner === categoryId) continue

    if (owner) moved += node.leafCount
    next = Object.fromEntries(
      Object.entries(next).map(([id, draft]) => [
        id,
        { ...draft, kindValueIds: carveOut(draft.kindValueIds, node, tree) }
      ])
    )
    next[categoryId] = {
      ...next[categoryId],
      kindValueIds: [...next[categoryId].kindValueIds, node.id]
    }
    changed = true
  }

  return changed ? { kind: 'assigned', drafts: next, moved } : { kind: 'already' }
}

export const removeNodes = (drafts: Drafts, categoryId: string, nodeIds: string[]): Drafts => ({
  ...drafts,
  [categoryId]: {
    ...drafts[categoryId],
    kindValueIds: drafts[categoryId].kindValueIds.filter((id) => !nodeIds.includes(id))
  }
})

export const setCategoryState = (drafts: Drafts, categoryId: string, state: LifeState): Drafts => ({
  ...drafts,
  [categoryId]:
    state === 'inactive'
      ? { state, kindValueIds: [], serialNumbers: [] }
      : { ...drafts[categoryId], state }
})

export const toggleScope = (drafts: Drafts, categoryId: string, serialNumber: string): Drafts => {
  const current = drafts[categoryId].serialNumbers
  return {
    ...drafts,
    [categoryId]: {
      ...drafts[categoryId],
      serialNumbers: current.includes(serialNumber)
        ? current.filter((serial) => serial !== serialNumber)
        : [...current, serialNumber]
    }
  }
}

export const unitCount = (ids: string[], tree: BoardTree) =>
  ids.reduce((sum, id) => sum + (tree.byId.get(id)?.leafCount ?? 0), 0)

export const uncategorizedCount = (tree: BoardTree, drafts: Drafts) => {
  let count = 0
  const walk = (node: BoardNode) => {
    if (node.parent && ownerOf(node, drafts)) return
    if (!node.children.length) {
      if (node.parent) count++
      return
    }
    node.children.forEach(walk)
  }
  walk(tree.root)
  return count
}

const leafKind = (node: BoardNode): string => {
  let current = node
  while (current.children.length) current = current.children[0]
  return current.kind
}

export const navigationLabel = (ids: string[], tree: BoardTree): string => {
  const nodes = ids.map((id) => tree.byId.get(id)).filter((node): node is BoardNode => !!node)
  if (!nodes.length) return ''

  const chain = (node: BoardNode) => {
    const out: BoardNode[] = []
    for (let p: BoardNode | undefined = node; p?.parent; p = p.parent) out.unshift(p)
    return out
  }
  const chains = nodes.map(chain)
  const common: BoardNode[] = []
  for (let i = 0; chains.every((c) => c[i] && c[i].id === chains[0][i].id); i++) {
    common.push(chains[0][i])
  }

  const parts = common.filter((node) => node.children.length).map((node) => node.value)
  const kind = leafKind(nodes[0]).toUpperCase()
  return [...parts, kind].filter(Boolean).join(' › ')
}

export interface Chip {
  key: string
  label: string
  ids: string[]
}

const pathOf = (node: BoardNode) => {
  const parts: string[] = []
  for (let p: BoardNode | undefined = node; p?.parent; p = p.parent) parts.unshift(p.value)
  return parts.join(' › ')
}

export const chipsOf = (ids: string[], tree: BoardTree): Chip[] => {
  const byParent = new Map<string, BoardNode[]>()
  const loose: BoardNode[] = []

  for (const id of ids) {
    const node = tree.byId.get(id)
    if (!node) continue
    if (!node.children.length && node.parent) {
      const key = node.parent.id
      byParent.set(key, [...(byParent.get(key) ?? []), node])
    } else {
      loose.push(node)
    }
  }

  const chips: Chip[] = loose.map((node) => ({
    key: node.id,
    label: `${pathOf(node)} · ${node.leafCount}`,
    ids: [node.id]
  }))

  for (const [parentId, nodes] of byParent) {
    if (nodes.length === 1) {
      chips.push({ key: nodes[0].id, label: pathOf(nodes[0]), ids: [nodes[0].id] })
      continue
    }
    const parent = tree.byId.get(parentId) ?? nodes[0].parent!
    chips.push({
      key: `group:${parentId}`,
      label: `${pathOf(parent) || parent.value} · ${nodes.length} ${plural(nodes[0].kind)}`,
      ids: nodes.map((node) => node.id)
    })
  }

  return chips
}

export const categoryColor = (code: number, theme: Theme) => {
  const colors = [theme.decoration.main, theme.text.success, theme.text.warning, theme.text.error, theme.text.primary]
  return colors[(code - 1) % colors.length] ?? theme.decoration.main
}

export type Installations = Record<string, string>

export const changedInstallations = (saved: Installations, drafts: Installations) =>
  Object.entries(drafts)
    .filter(([serialNumber, point]) => (saved[serialNumber] ?? '') !== point)
    .map(([serialNumber, point]) => ({ serialNumber, installationPoint: point.trim() || null }))

export interface ScopeStatus {
  operational: Set<string>
  uncovered: string[]
  withoutCategory: string[]
  withoutPoint: string[]
}

export const scopeStatus = (
  modulockers: { serialNumber: string; state: LifeState }[],
  drafts: Drafts,
  installations: Installations
): ScopeStatus => {
  const active = Object.entries(drafts).filter(([, draft]) => draft.state === 'active')
  const categoriesOf = (serial: string) => active.filter(([, draft]) => draft.serialNumbers.includes(serial))

  const withoutPoint = modulockers.filter((m) => !(installations[m.serialNumber] ?? '').trim()).map((m) => m.serialNumber)
  const withoutCategory = modulockers.filter((m) => !categoriesOf(m.serialNumber).length).map((m) => m.serialNumber)
  const operational = new Set(
    modulockers
      .filter((m) => m.state === 'active' && !withoutPoint.includes(m.serialNumber) && !withoutCategory.includes(m.serialNumber))
      .map((m) => m.serialNumber)
  )
  const uncovered = active
    .filter(([, draft]) => !draft.serialNumbers.some((serial) => operational.has(serial)))
    .map(([id]) => id)

  return { operational, uncovered, withoutCategory, withoutPoint }
}

export const leavesOf = (ids: string[], tree: BoardTree) => {
  const out = new Set<string>()
  const walk = (node: BoardNode) => {
    if (!node.children.length) out.add(node.id)
    else node.children.forEach(walk)
  }
  ids.forEach((id) => {
    const node = tree.byId.get(id)
    if (node) walk(node)
  })
  return [...out]
}
