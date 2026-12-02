import type { BoardNode, BoardTree } from '@/pages/condominiums/helpers'

export const G = {
  PAD: 24,
  TOP: 26,
  ROW: 84,
  NODE_W: 118,
  NODE_H: 46,
  ROOT_W: 200,
  GROUP_W: 158,
  GROUP_H: 92,
  GAP: 16,
  BRANCH_GAP: 22,
  COL_MIN: 214,
  DIVIDER: 30,
  LOCKER_TOP: 58
} as const

/** Armário: colunas de portas por módulo, 14 linhas, como o module-builder. */
export const CAB = {
  COL_W: 30,
  ROW_H: 8.6,
  FRAME: 4,
  MODULE_GAP: 3,
  ROWS: 14
} as const

export const cabinetWidth = (modules: number) => {
  const count = Math.max(1, modules)
  const moduleW = CAB.COL_W * 2 + 1
  return count * moduleW + (count - 1) * CAB.MODULE_GAP + CAB.FRAME * 2
}

export const CABINET_H = CAB.ROWS * CAB.ROW_H + 13 + CAB.FRAME * 2

/** Do topo do armário até o mini grafo: armário, serial e descrição. */
const LABELS_H = 158
const MINI_TOP = LABELS_H + 50

export const M = {
  NODE_W: 68,
  NODE_H: 32,
  GROUP_W: 82,
  GROUP_H: 40,
  MORE_W: 36,
  GAP: 8,
  ROOT_GAP: 16,
  ROW: 50,
  MAX_CHILDREN: 3,
  EMPTY_W: 184,
  EMPTY_H: 30
} as const

export interface PlacedNode {
  node: BoardNode
  type: 'root' | 'node' | 'group'
  x: number
  y: number
  w: number
  h: number
  draggable: boolean
}

export interface Edge {
  x1: number
  y1: number
  x2: number
  y2: number
}

export interface MiniNode {
  type: 'node' | 'group' | 'more'
  node?: BoardNode
  count?: number
  /** centro, relativo ao começo do mini grafo */
  x: number
  rel: number
  w: number
  h: number
  root: boolean
  parent?: MiniNode
}

export interface MiniGraph {
  nodes: MiniNode[]
  w: number
  h: number
  empty: boolean
}

export interface LockerColumn {
  serialNumber: string
  modules: number
  x: number
  w: number
  y: number
  cabinetW: number
  labelsY: number
  miniY: number
  mini: MiniGraph
  countY: number
  bottom: number
}

export interface BoardLayout {
  width: number
  height: number
  dividerY: number
  nodes: PlacedNode[]
  edges: Edge[]
  lockers: LockerColumn[]
}

export interface LockerInput {
  serialNumber: string
  modules: number
}

export const miniGraph = (links: string[], tree: BoardTree): MiniGraph => {
  const ids = [...links]
    .filter((id) => tree.byId.has(id))
    .sort((a, b) => tree.byId.get(a)!.order - tree.byId.get(b)!.order)

  if (!ids.length) return { nodes: [], w: M.EMPTY_W, h: M.EMPTY_H, empty: true }

  let cursor = 0
  let maxRel = 0
  const nodes: MiniNode[] = []

  const build = (
    node: BoardNode,
    rel: number,
    parent: MiniNode | undefined,
    root: boolean
  ): MiniNode => {
    const me: MiniNode = { type: 'node', node, rel, parent, root, x: 0, w: M.NODE_W, h: M.NODE_H }
    nodes.push(me)
    maxRel = Math.max(maxRel, rel)

    if (node.group) {
      const group: MiniNode = {
        type: 'group', node, rel: rel + 1, parent: me, root: false,
        x: cursor + M.GROUP_W / 2, w: M.GROUP_W, h: M.GROUP_H
      }
      cursor += M.GROUP_W + M.GAP
      nodes.push(group)
      maxRel = Math.max(maxRel, rel + 1)
      me.x = group.x
      return me
    }

    const kids = node.children.filter((child) => child.children.length)
    const made = kids
      .slice(0, M.MAX_CHILDREN)
      .map((child) => build(child, rel + 1, me, false))

    if (kids.length > M.MAX_CHILDREN) {
      const more: MiniNode = {
        type: 'more', count: kids.length - M.MAX_CHILDREN, rel: rel + 1, parent: me, root: false,
        x: cursor + M.MORE_W / 2, w: M.MORE_W, h: M.NODE_H
      }
      cursor += M.MORE_W + M.GAP
      nodes.push(more)
      made.push(more)
    }

    me.x = made.length ? (made[0].x + made[made.length - 1].x) / 2 : cursor
    return me
  }

  ids.forEach((id) => {
    build(tree.byId.get(id)!, 0, undefined, true)
    cursor += M.ROOT_GAP
  })

  return {
    nodes,
    w: cursor - M.GAP - M.ROOT_GAP,
    h: maxRel * M.ROW + M.GROUP_H,
    empty: false
  }
}

/**
 * Posições de tudo o que o quadro desenha. A largura é a do conteúdo (ou a do
 * contêiner, se maior): árvore larga ou muitos modulockers fazem o quadro
 * rolar na horizontal, nunca sobrepor.
 */
export const layoutBoard = (
  tree: BoardTree,
  lockers: LockerInput[],
  links: Record<string, string[]>,
  containerWidth: number
): BoardLayout => {
  const { root } = tree
  const centers = new Map<BoardNode, number>()
  const groupX = new Map<BoardNode, number>()
  let cursor = 0
  let maxDepth = 0

  const place = (node: BoardNode) => {
    if (node.group) {
      maxDepth = Math.max(maxDepth, node.depth)
      groupX.set(node, cursor)
      centers.set(node, cursor + G.GROUP_W / 2)
      cursor += G.GROUP_W + G.GAP
    } else if (node.children.length) {
      maxDepth = Math.max(maxDepth, node.depth)
      node.children.forEach(place)
      const first = centers.get(node.children[0])!
      const last = centers.get(node.children[node.children.length - 1])!
      centers.set(node, (first + last) / 2)
    } else {
      centers.set(node, cursor + G.NODE_W / 2)
      cursor += G.NODE_W + G.GAP
    }
    if (node.depth === 1) cursor += G.BRANCH_GAP
  }
  place(root)

  const used = Math.max(0, cursor - G.GAP - (root.group ? 0 : G.BRANCH_GAP))
  const treeW = Math.max(used, G.ROOT_W)

  const columns = lockers.map((locker) => {
    const mini = miniGraph(links[locker.serialNumber] ?? [], tree)
    const cabW = cabinetWidth(locker.modules)
    return {
      locker,
      mini,
      cabW,
      w: Math.max(G.COL_MIN, mini.w + 28, cabW + 28)
    }
  })
  const lockersW = columns.reduce((sum, column) => sum + column.w, 0)

  const width = Math.max(containerWidth, Math.max(treeW, lockersW) + G.PAD * 2)
  const ox = (width - used) / 2

  const groupY = G.TOP + (maxDepth + 1) * G.ROW
  const nodes: PlacedNode[] = []
  const edges: Edge[] = []
  const draggable = !tree.flat

  const emit = (node: BoardNode) => {
    const cx = centers.get(node)! + ox
    const y = G.TOP + node.depth * G.ROW

    if (node.depth === 0) {
      nodes.push({ node, type: 'root', x: cx - G.ROOT_W / 2, y, w: G.ROOT_W, h: G.NODE_H, draggable: false })
    } else {
      nodes.push({ node, type: 'node', x: cx - G.NODE_W / 2, y, w: G.NODE_W, h: G.NODE_H, draggable })
    }

    if (node.group) {
      const gx = groupX.get(node)! + ox
      nodes.push({ node, type: 'group', x: gx, y: groupY, w: G.GROUP_W, h: G.GROUP_H, draggable })
      edges.push({ x1: cx, y1: y + G.NODE_H, x2: gx + G.GROUP_W / 2, y2: groupY })
      return
    }

    for (const child of node.children) {
      if (!child.children.length) continue
      edges.push({ x1: cx, y1: y + G.NODE_H, x2: centers.get(child)! + ox, y2: G.TOP + child.depth * G.ROW })
      emit(child)
    }
  }
  if (root.children.length) emit(root)

  const treeBottom = root.children.length ? groupY + G.GROUP_H : G.TOP + G.NODE_H
  const dividerY = treeBottom + G.DIVIDER
  const lockerY = treeBottom + G.LOCKER_TOP

  // Centrado na parte visível do quadro, para os modulockers aparecerem sem
  // rolar mesmo quando a árvore é muito mais larga que a tela.
  let x = Math.max(G.PAD, (Math.min(width, containerWidth || width) - lockersW) / 2)
  const placed: LockerColumn[] = columns.map(({ locker, mini, cabW, w }) => {
    const miniY = lockerY + MINI_TOP
    const countY = miniY + 18 + mini.h + 24
    const column: LockerColumn = {
      serialNumber: locker.serialNumber,
      modules: locker.modules,
      x,
      w,
      y: lockerY,
      cabinetW: cabW,
      labelsY: lockerY + LABELS_H,
      miniY,
      mini,
      countY,
      bottom: countY + 12
    }
    x += w
    return column
  })

  const height = Math.max(
    dividerY + 40,
    ...placed.map((column) => column.bottom + 12)
  )

  return { width, height, dividerY, nodes, edges, lockers: placed }
}
