import type { BoardNode, BoardTree } from '@/pages/condominiums/helpers'

export const T = {
  ROW: 92,
  NODE_W: 128,
  NODE_H: 44,
  ROOT_W: 200,
  CELL_W: 46,
  CELL_H: 22,
  CELL_GAP: 4,
  MAX_COLS: 10,
  GAP: 24,
  PAD: 24
} as const

export const LEAF_LABEL_SCALE = 0.9

export interface PlacedNode {
  node: BoardNode
  type: 'root' | 'node' | 'leaf'
  x: number
  y: number
  w: number
  h: number
}

export interface TreeEdge {
  x1: number
  y1: number
  x2: number
  y2: number
}

export interface TreeLayout {
  width: number
  height: number
  nodes: PlacedNode[]
  edges: TreeEdge[]
}

const gridOf = (count: number) => {
  const cols = Math.min(T.MAX_COLS, Math.max(1, count))
  const rows = Math.ceil(count / cols)
  return {
    cols,
    w: cols * T.CELL_W + (cols - 1) * T.CELL_GAP,
    h: rows * T.CELL_H + (rows - 1) * T.CELL_GAP
  }
}

const isLeaf = (node: BoardNode) => !node.children.length

export const layoutTree = (tree: BoardTree): TreeLayout => {
  const nodes: PlacedNode[] = []
  const edges: TreeEdge[] = []
  let bottom = 0

  const place = (node: BoardNode, x0: number): number => {
    const y = T.PAD + node.depth * T.ROW
    const leaves = node.children.filter(isLeaf)
    const inner = node.children.filter((child) => !isLeaf(child))
    const boxW = node.depth === 0 ? T.ROOT_W : T.NODE_W

    const slots: { w: number; draw: (x: number) => number }[] = []
    if (leaves.length) {
      const grid = gridOf(leaves.length)
      slots.push({
        w: grid.w,
        draw: (x) => {
          const gy = y + T.ROW
          leaves.forEach((leaf, i) => {
            const cx = x + (i % grid.cols) * (T.CELL_W + T.CELL_GAP)
            const cy = gy + Math.floor(i / grid.cols) * (T.CELL_H + T.CELL_GAP)
            nodes.push({ node: leaf, type: 'leaf', x: cx, y: cy, w: T.CELL_W, h: T.CELL_H })
          })
          bottom = Math.max(bottom, gy + grid.h)
          return x + grid.w / 2
        }
      })
    }
    inner.forEach((child) => {
      const w = measure(child)
      slots.push({ w, draw: (x) => { place(child, x); return x + w / 2 } })
    })

    const content = slots.reduce((sum, slot) => sum + slot.w, 0) + Math.max(0, slots.length - 1) * T.GAP
    const width = Math.max(content, boxW)
    let cursor = x0 + (width - content) / 2
    const cx = x0 + width / 2

    nodes.push({
      node,
      type: node.depth === 0 ? 'root' : 'node',
      x: cx - boxW / 2,
      y,
      w: boxW,
      h: T.NODE_H
    })
    bottom = Math.max(bottom, y + T.NODE_H)

    for (const slot of slots) {
      const childX = slot.draw(cursor)
      edges.push({ x1: cx, y1: y + T.NODE_H, x2: childX, y2: y + T.ROW })
      cursor += slot.w + T.GAP
    }
    return width
  }

  const widths = new Map<BoardNode, number>()
  const measure = (node: BoardNode): number => {
    const cached = widths.get(node)
    if (cached !== undefined) return cached
    const leaves = node.children.filter(isLeaf)
    const inner = node.children.filter((child) => !isLeaf(child))
    const slots = [
      ...(leaves.length ? [gridOf(leaves.length).w] : []),
      ...inner.map(measure)
    ]
    const content = slots.reduce((sum, w) => sum + w, 0) + Math.max(0, slots.length - 1) * T.GAP
    const width = Math.max(content, node.depth === 0 ? T.ROOT_W : T.NODE_W)
    widths.set(node, width)
    return width
  }

  const width = place(tree.root, T.PAD)
  return { width: width + T.PAD * 2, height: bottom + T.PAD, nodes, edges }
}

export interface View {
  scale: number
  x: number
  y: number
}

export const MIN_SCALE = 0.05
export const MAX_SCALE = 3

const clamp = (value: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, value))

export const fitView = (layout: TreeLayout, viewW: number, viewH: number): View => {
  const scale = clamp(Math.min(viewW / layout.width, viewH / layout.height, 1))
  return {
    scale,
    x: (viewW - layout.width * scale) / 2,
    y: Math.max(0, (viewH - layout.height * scale) / 2)
  }
}

export const zoomAt = (view: View, factor: number, px: number, py: number): View => {
  const scale = clamp(view.scale * factor)
  const k = scale / view.scale
  return { scale, x: px - (px - view.x) * k, y: py - (py - view.y) * k }
}

export const toWorld = (view: View, px: number, py: number) => ({
  x: (px - view.x) / view.scale,
  y: (py - view.y) / view.scale
})
