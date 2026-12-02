import type { BoardNode, BoardTree } from '@/pages/condominiums/helpers'

export interface Selection {
  ids: string[]
  anchor: string | null
}

export type SelectMode = 'single' | 'toggle' | 'range'

export const emptySelection: Selection = { ids: [], anchor: null }

const siblings = (a: BoardNode, b: BoardNode) => !!a.parent && a.parent === b.parent

export const select = (
  selection: Selection,
  nodeId: string,
  mode: SelectMode,
  tree: BoardTree
): Selection => {
  const node = tree.byId.get(nodeId)
  if (!node) return selection
  const anchor = selection.anchor ? tree.byId.get(selection.anchor) : undefined
  const sameGroup = !!anchor && siblings(anchor, node)

  if (mode === 'single' || !sameGroup) return { ids: [nodeId], anchor: nodeId }

  if (mode === 'toggle') {
    const ids = selection.ids.includes(nodeId)
      ? selection.ids.filter((id) => id !== nodeId)
      : [...selection.ids, nodeId]
    return { ids, anchor: nodeId }
  }

  const children = node.parent!.children
  const from = children.indexOf(anchor!)
  const to = children.indexOf(node)
  const range = children
    .slice(Math.min(from, to), Math.max(from, to) + 1)
    .map((child) => child.id)
  return { ids: [...new Set([...selection.ids, ...range])], anchor: selection.anchor }
}
