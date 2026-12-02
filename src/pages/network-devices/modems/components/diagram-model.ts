import type {
  IDiagram,
  IDiagramAnnotation,
  IDiagramLayout,
  IModemModel,
  IModemModelPort,
  INetworkNode,
  ISaveTopologyPayload,
  ModemClientLink,
  ModulockerKind,
  NetworkNodeKind
} from '../../types'
import { METRICS } from './diagram-tokens'

export const MODEM_REF = 'modem'
export const WIFI_PORT = 'WIFI'
export const GRID = 22
export const PORT_WIDTH = { modem: 40, switch: 28 }
export const PORT_GAP = 6
export const PORT_ROW_BOTTOM = 10

export const SIZES = {
  modem: { w: 220, h: 154 },
  switch4: { w: 198, h: 154 },
  switch8: { w: 308, h: 154 },
  device: { w: 154, h: 132 }
}

export const MIN_SIZES = {
  modem: { w: 198, h: 154 },
  device: { w: 132, h: 110 }
}

export interface DiagramParent {
  ref: string
  port: string | null
}

export interface DiagramNode {
  ref: string
  id?: string
  name: string
  kind: NetworkNodeKind
  link: ModemClientLink
  parent: DiagramParent | null
  uplinkPort: number | null
  portCount: number | null
  layout: IDiagramLayout
  trackingCode: string | null
  assetId: string | null
  ip: string | null
  mask: string | null
  gateway: string | null
  mac: string | null
  modulockerKind: ModulockerKind | null
  modulockerSerial: string | null
  description: string | null
}

export interface DiagramState {
  modem: IDiagramLayout
  nodes: DiagramNode[]
  annotations: IDiagramAnnotation[]
}

export interface Point {
  x: number
  y: number
}

/**
 * @param value coordenada em pixels
 * @returns a coordenada no ponto mais próximo da grade
 */
export const snap = (value: number) => Math.round(value / GRID) * GRID

export const isSwitch = (node: Pick<DiagramNode, 'kind'>) =>
  node.kind === 'switch'

/**
 * @param portCount quantidade de portas do switch
 * @returns o tamanho padrão do card
 */
export const switchSize = (portCount: number | null) =>
  portCount === 8 ? SIZES.switch8 : SIZES.switch4

/**
 * @param node o switch
 * @returns o menor tamanho em que as portas ainda cabem
 */
export const minSize = (node?: DiagramNode) => {
  if (!node) return MIN_SIZES.modem
  if (!isSwitch(node)) return MIN_SIZES.device

  const ports = node.portCount ?? 4

  return {
    w: ports * PORT_WIDTH.switch + (ports - 1) * PORT_GAP + 2 * GRID,
    h: SIZES.switch4.h
  }
}

/**
 * @param node o switch
 * @returns as portas dele, numeradas a partir de 1
 */
export const switchPorts = (node: DiagramNode) =>
  Array.from({ length: node.portCount ?? 0 }, (_, index) => String(index + 1))

/**
 * @param state o diagrama
 * @param ref o pai
 * @param model as portas do modelo do modem
 * @returns as portas onde se pode ligar um equipamento; vazio para quem não tem portas
 */
export const downstreamPorts = (
  state: DiagramState,
  ref: string,
  model?: IModemModel
): string[] => {
  if (ref === MODEM_REF) return (model?.ports ?? []).map((item) => item.port)

  const node = state.nodes.find((item) => item.ref === ref)
  if (!node || !isSwitch(node)) return []

  return switchPorts(node).filter((port) => Number(port) !== node.uplinkPort)
}

/**
 * @param state o diagrama
 * @param parentRef o pai
 * @param port a porta do pai
 * @returns os equipamentos ligados naquela porta
 */
export const childrenAt = (
  state: DiagramState,
  parentRef: string,
  port?: string | null
) =>
  state.nodes.filter(
    (node) =>
      node.parent?.ref === parentRef &&
      (port === undefined || node.parent.port === port)
  )

/**
 * @param state o diagrama
 * @param fromRef pai pretendido
 * @param port porta do pai
 * @param toRef equipamento que vai ser ligado
 * @param model as portas do modelo do modem
 * @returns a mensagem que impede a ligação, ou `null` quando ela pode ser feita
 */
export const linkError = (
  state: DiagramState,
  fromRef: string,
  port: string,
  toRef: string,
  model?: IModemModel
): string | null => {
  if (toRef === MODEM_REF) return 'O modem é a raiz do diagrama.'
  if (fromRef === toRef)
    return 'Não dá para ligar um equipamento nele mesmo.'

  if (!downstreamPorts(state, fromRef, model).includes(port))
    return 'Essa porta não aceita ligação.'

  const occupied = childrenAt(state, fromRef, port).filter(
    (node) => node.ref !== toRef
  )

  if (port !== WIFI_PORT && occupied.length)
    return `A porta ${port} já está ocupada por ${occupied[0].name}.`

  let current: string | undefined = fromRef

  for (let depth = 0; current && current !== MODEM_REF && depth < 200; depth++) {
    if (current === toRef)
      return 'Não dá para ligar um equipamento abaixo de um que depende dele.'

    current = state.nodes.find((node) => node.ref === current)?.parent?.ref
  }

  return null
}

/**
 * @param state o diagrama
 * @param fromRef pai
 * @param port porta do pai
 * @param toRef equipamento ligado
 * @returns o diagrama com a ligação feita
 */
export const linkNodes = (
  state: DiagramState,
  fromRef: string,
  port: string,
  toRef: string
): DiagramState => ({
  ...state,
  nodes: state.nodes.map((node) =>
    node.ref === toRef
      ? {
          ...node,
          parent: { ref: fromRef, port },
          link: port === WIFI_PORT ? 'wifi' : 'ethernet',
          uplinkPort: isSwitch(node) ? (node.uplinkPort ?? 1) : node.uplinkPort
        }
      : node
  )
})

/**
 * @param state o diagrama
 * @param ref equipamento a desligar
 * @returns o diagrama com o equipamento solto
 */
export const unlinkNode = (state: DiagramState, ref: string): DiagramState => ({
  ...state,
  nodes: state.nodes.map((node) =>
    node.ref === ref ? { ...node, parent: null } : node
  )
})

/**
 * @param state o diagrama
 * @param ref equipamento a remover
 * @returns o diagrama sem ele, com o que estava ligado nele solto
 */
export const removeNode = (state: DiagramState, ref: string): DiagramState => ({
  ...state,
  nodes: state.nodes
    .filter((node) => node.ref !== ref)
    .map((node) => (node.parent?.ref === ref ? { ...node, parent: null } : node))
})

/**
 * @param state o diagrama
 * @param ref o switch
 * @param portCount 4 ou 8
 * @returns o diagrama com o switch redimensionado e quem ficou sem porta solto
 */
export const setPortCount = (
  state: DiagramState,
  ref: string,
  portCount: number
): DiagramState => {
  const size = switchSize(portCount)

  return {
    ...state,
    nodes: state.nodes.map((node) => {
      if (node.ref === ref)
        return {
          ...node,
          portCount,
          uplinkPort:
            node.uplinkPort && node.uplinkPort <= portCount ? node.uplinkPort : 1,
          layout: { ...node.layout, w: Math.max(node.layout.w, size.w) }
        }

      if (
        node.parent?.ref === ref &&
        node.parent.port &&
        Number(node.parent.port) > portCount
      )
        return { ...node, parent: null }

      return node
    })
  }
}

/**
 * @param state o diagrama
 * @returns os equipamentos sem ligação, que o backend não sabe representar
 */
export const looseNodes = (state: DiagramState) =>
  state.nodes.filter((node) => !node.parent)

/**
 * @param roots a árvore como o backend devolve
 * @returns as posições do traçado automático: centro horizontal e topo de cada nó
 */
export const layoutTree = (roots: INetworkNode[]) => {
  const widths = new Map<string, number>()

  const measure = (node: INetworkNode): number => {
    const children = node.children ?? []

    const own = children.length
      ? Math.max(
          children.reduce((total, child) => total + measure(child), 0) +
            (children.length - 1) * METRICS.siblingGap,
          METRICS.cardWidth
        )
      : METRICS.cardWidth

    widths.set(node.id, own)

    return own
  }

  const totalWidth =
    roots.reduce((total, root) => total + measure(root), 0) +
    Math.max(roots.length - 1, 0) * METRICS.siblingGap

  const placements: { node: INetworkNode; cx: number; top: number }[] = []
  let depth = 0

  const place = (node: INetworkNode, left: number, level: number) => {
    const width = widths.get(node.id) ?? METRICS.cardWidth

    depth = Math.max(depth, level)

    placements.push({
      node,
      cx: left + width / 2,
      top:
        METRICS.marginTop +
        METRICS.modemHeight +
        METRICS.modemGap +
        level * METRICS.levelHeight
    })

    let cursor = left

    for (const child of node.children ?? []) {
      place(child, cursor, level + 1)
      cursor += (widths.get(child.id) ?? METRICS.cardWidth) + METRICS.siblingGap
    }
  }

  let cursor = METRICS.marginX

  for (const root of roots) {
    place(root, cursor, 0)
    cursor += (widths.get(root.id) ?? METRICS.cardWidth) + METRICS.siblingGap
  }

  const stageWidth = Math.max(880, totalWidth + METRICS.marginX * 2)
  const firstLevel = placements.filter((item) => !item.node.parentId)

  return {
    placements,
    stageWidth,
    modemCx: firstLevel.length
      ? (firstLevel[0].cx + firstLevel[firstLevel.length - 1].cx) / 2
      : stageWidth / 2
  }
}

/**
 * @param topology a árvore como o backend devolve
 * @param diagram posição do modem e anotações gravadas
 * @returns o diagrama pronto para desenhar; quem não tem posição gravada recebe a do traçado automático
 */
export const fromTopology = (
  topology: INetworkNode[],
  diagram?: IDiagram
): DiagramState => {
  const { placements, modemCx } = layoutTree(topology)

  const nodes: DiagramNode[] = placements.map(({ node, cx, top }) => {
    const portCount = node.kind === 'switch' ? (node.portCount ?? 4) : null
    const size = node.kind === 'switch' ? switchSize(portCount) : SIZES.device

    return {
      ref: node.id,
      id: node.id,
      name: node.name,
      kind: node.kind,
      link: node.link,
      parent: { ref: node.parentId ?? MODEM_REF, port: node.parentPort ?? null },
      uplinkPort: node.kind === 'switch' ? (node.uplinkPort ?? 1) : null,
      portCount,
      layout: node.layout ?? {
        x: snap(cx - size.w / 2),
        y: snap(top),
        w: size.w,
        h: size.h
      },
      trackingCode: node.trackingCode,
      assetId: node.assetId,
      ip: node.ip,
      mask: node.mask,
      gateway: node.gateway,
      mac: node.mac,
      modulockerKind: node.modulockerKind,
      modulockerSerial: node.modulockerSerial,
      description: node.description
    }
  })

  return {
    modem: diagram?.modemLayout ?? {
      x: snap(modemCx - SIZES.modem.w / 2),
      y: snap(METRICS.marginTop),
      w: SIZES.modem.w,
      h: SIZES.modem.h
    },
    nodes,
    annotations: diagram?.annotations ?? []
  }
}

/**
 * @param state o diagrama do editor, sem equipamento solto
 * @returns o corpo do `PUT /topology`
 */
export const toPayload = (state: DiagramState): ISaveTopologyPayload => ({
  modemLayout: state.modem,
  annotations: state.annotations,
  nodes: state.nodes.map((node) => ({
    ref: node.ref,
    ...(node.id ? { id: node.id } : {}),
    name: node.name,
    kind: node.kind,
    link: node.link,
    parentRef:
      !node.parent || node.parent.ref === MODEM_REF ? null : node.parent.ref,
    parentPort: node.parent?.port ?? null,
    uplinkPort: node.uplinkPort,
    portCount: node.portCount,
    layout: node.layout,
    ...Object.fromEntries(
      Object.entries({
        assetId: node.assetId,
        ip: node.ip,
        mask: node.mask,
        gateway: node.gateway,
        mac: node.mac,
        modulockerKind: node.modulockerKind,
        modulockerSerial: node.modulockerSerial,
        description: node.description
      }).filter(([, value]) => value !== null && value !== '')
    )
  }))
})

/**
 * @param layout posição e tamanho do card
 * @param ports portas da fileira, na ordem de desenho
 * @param width largura de cada porta
 * @returns o ponto de saída do fio de cada porta, no pé do card
 */
export const portAnchors = (
  layout: IDiagramLayout,
  ports: string[],
  width: number
): Record<string, Point> => {
  const total = ports.length * width + Math.max(ports.length - 1, 0) * PORT_GAP
  const left = layout.x + (layout.w - total) / 2

  return Object.fromEntries(
    ports.map((port, index) => [
      port,
      {
        x: left + index * (width + PORT_GAP) + width / 2,
        y: layout.y + layout.h - PORT_ROW_BOTTOM
      }
    ])
  )
}

/**
 * @param model modelo do modem
 * @returns a fileira de portas do modem, com a WAN móvel na frente
 */
export const modemPortRow = (model?: IModemModel) => [
  'WAN',
  ...(model?.ports ?? []).map((item) => item.port)
]

/**
 * @param state o diagrama
 * @param node equipamento ligado
 * @param model modelo do modem
 * @returns de onde sai o fio que chega nele
 */
export const wireStart = (
  state: DiagramState,
  node: DiagramNode,
  model?: IModemModel
): Point | null => {
  if (!node.parent) return null

  if (node.parent.ref === MODEM_REF) {
    const anchors = portAnchors(state.modem, modemPortRow(model), PORT_WIDTH.modem)

    return node.parent.port && anchors[node.parent.port]
      ? anchors[node.parent.port]
      : { x: state.modem.x + state.modem.w / 2, y: state.modem.y + state.modem.h }
  }

  const parent = state.nodes.find((item) => item.ref === node.parent!.ref)
  if (!parent) return null

  if (isSwitch(parent) && node.parent.port) {
    const anchors = portAnchors(parent.layout, switchPorts(parent), PORT_WIDTH.switch)

    if (anchors[node.parent.port]) return anchors[node.parent.port]
  }

  return { x: parent.layout.x + parent.layout.w / 2, y: parent.layout.y + parent.layout.h }
}

/**
 * @param from ponto de saída
 * @param to ponto de chegada
 * @returns a curva do fio, no mesmo traçado do diagrama
 */
export const wirePath = (from: Point, to: Point) => {
  const reach = Math.max(20, Math.min(METRICS.curveReach, Math.abs(to.y - from.y) / 2))

  return `M ${from.x} ${from.y} C ${from.x} ${from.y + reach}, ${to.x} ${to.y - reach}, ${to.x} ${to.y}`
}

/**
 * @param node equipamento ligado
 * @param model modelo do modem
 * @returns o texto da pílula no meio do fio
 */
export const wireLabel = (
  node: Pick<DiagramNode, 'link' | 'parent'>,
  model?: IModemModel
) => {
  if (node.link === 'wifi' && (!node.parent?.port || node.parent.port === WIFI_PORT))
    return 'Wi-Fi'

  const port = node.parent?.port
  if (!port) return node.link === 'wifi' ? 'Wi-Fi' : 'LAN'

  if (node.parent?.ref === MODEM_REF)
    return modelPort(model, port)?.port === WIFI_PORT ? 'Wi-Fi' : port

  return `porta ${port}`
}

export interface OutlineRow {
  node: INetworkNode
  prefix: string
  wire: string
}

/**
 * @param topology a árvore como o backend devolve
 * @param model modelo do modem
 * @returns uma linha por equipamento, em profundidade, com o traço de árvore (`├─`, `└─`) e o texto do fio
 */
export const outlineRows = (
  topology: INetworkNode[],
  model?: IModemModel
): OutlineRow[] => {
  const rows: OutlineRow[] = []

  const walk = (list: INetworkNode[], parentRef: string, indent: string) => {
    list.forEach((node, index) => {
      const last = index === list.length - 1

      rows.push({
        node,
        prefix: `${indent}${last ? '└─ ' : '├─ '}`,
        wire: wireLabel(
          { link: node.link, parent: { ref: parentRef, port: node.parentPort } },
          model
        )
      })

      walk(node.children ?? [], node.id, `${indent}${last ? '   ' : '│  '}`)
    })
  }

  walk(topology, MODEM_REF, '')

  return rows
}

/**
 * @param model modelo do modem
 * @param port porta procurada
 * @returns a descrição da porta no catálogo do modelo
 */
export const modelPort = (
  model: IModemModel | undefined,
  port: string
): IModemModelPort | undefined => model?.ports.find((item) => item.port === port)

/**
 * @param state o diagrama
 * @param node equipamento
 * @param model modelo do modem
 * @returns onde ele está ligado, por extenso
 */
export const parentLabel = (
  state: DiagramState,
  node: DiagramNode,
  model?: IModemModel
) => {
  if (!node.parent) return 'Sem ligação'

  const parent =
    node.parent.ref === MODEM_REF
      ? 'Modem'
      : (state.nodes.find((item) => item.ref === node.parent!.ref)?.name ?? '—')

  const port = node.parent.port
  if (!port) return parent

  if (node.parent.ref === MODEM_REF)
    return `${parent} · ${modelPort(model, port)?.label ?? port}`

  return `${parent} · porta ${port}`
}

/**
 * @param state o diagrama
 * @returns largura e altura do palco, com folga além do último elemento
 */
export const stageSize = (state: DiagramState) => {
  const rights = [
    state.modem.x + state.modem.w + 260,
    ...state.nodes.map((node) => node.layout.x + node.layout.w),
    ...state.annotations.map((item) =>
      item.type === 'line' ? Math.max(item.x1, item.x2) : item.x + 200
    )
  ]
  const bottoms = [
    state.modem.y + state.modem.h,
    ...state.nodes.map((node) => node.layout.y + node.layout.h),
    ...state.annotations.map((item) =>
      item.type === 'line' ? Math.max(item.y1, item.y2) : item.y + 40
    )
  ]

  return {
    width: Math.max(880, Math.max(...rights) + 4 * GRID),
    height: Math.max(440, Math.max(...bottoms) + 12 * GRID)
  }
}

/**
 * Achata a árvore para o seletor de pai, indentando pela profundidade.
 *
 * O nó em edição e toda a descendência dele saem da lista: pendurá-lo abaixo de
 * um filho seria um ciclo, que o backend recusa. Tirar a opção da lista é melhor
 * do que deixar escolher e devolver erro.
 *
 * @param nodes a árvore
 * @param exclude nó em edição, cuja subárvore não pode ser pai
 */
export const parentOptions = (nodes: INetworkNode[], exclude?: string) => {
  const options: { label: string; value: string }[] = []

  const walk = (list: INetworkNode[], depth: number) => {
    for (const node of list) {
      if (node.id === exclude) continue

      options.push({
        label: `${'— '.repeat(depth)}${node.name}`,
        value: node.id
      })

      walk(node.children ?? [], depth + 1)
    }
  }

  walk(nodes, 0)

  return options
}
