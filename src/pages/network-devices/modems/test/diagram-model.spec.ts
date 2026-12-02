import type { IModemModel, INetworkNode } from '../../types'
import {
  MODEM_REF,
  fromTopology,
  linkError,
  linkNodes,
  looseNodes,
  outlineRows,
  removeNode,
  setPortCount,
  toPayload,
  unlinkNode,
  wireLabel,
  type DiagramState
} from '../components/diagram-model'

const model: IModemModel = {
  model: 'AQUARIO-2002',
  ports: [
    { port: 'GE', label: 'Gigabit', link: 'ethernet' },
    { port: 'ETH', label: 'Ethernet', link: 'ethernet' },
    { port: 'WIFI', label: 'Wi-Fi', link: 'wifi' }
  ]
}

const node = (patch: Partial<INetworkNode>): INetworkNode => ({
  id: 'x',
  modemId: 'm1',
  parentId: null,
  kind: 'ip_camera',
  assetId: null,
  name: 'x',
  link: 'ethernet',
  trackingCode: 'ABCD-EFGH',
  ip: null,
  mask: null,
  gateway: null,
  mac: null,
  modulockerKind: null,
  modulockerSerial: null,
  description: null,
  parentPort: null,
  uplinkPort: null,
  portCount: null,
  layout: null,
  children: [],
  ...patch
})

const topology = (): INetworkNode[] => [
  node({
    id: 'sw',
    name: 'Switch portaria',
    kind: 'switch',
    parentPort: 'GE',
    portCount: 4,
    uplinkPort: 1,
    children: [
      node({ id: 'cam', name: 'Câmera hall', parentId: 'sw', parentPort: '2' })
    ]
  }),
  node({ id: 'pos', name: 'Maquininha', kind: 'card_machine', link: 'wifi', parentPort: 'WIFI' })
]

describe('diagram-model', () => {
  let state: DiagramState

  beforeEach(() => {
    state = fromTopology(topology())
  })

  it('posiciona pelo traçado automático quem não tem layout gravado', () => {
    expect(state.nodes).toHaveLength(3)
    state.nodes.forEach((item) => {
      expect(item.layout.w).toBeGreaterThan(0)
      expect(item.layout.x % 22).toBe(0)
    })
    expect(state.nodes.find((item) => item.ref === 'cam')!.parent).toEqual({
      ref: 'sw',
      port: '2'
    })
  })

  it('não deixa ligar duas coisas na mesma porta de cabo', () => {
    expect(linkError(state, MODEM_REF, 'GE', 'pos', model)).toMatch(/ocupada/)
    expect(linkError(state, 'sw', '2', 'pos', model)).toMatch(/ocupada/)
  })

  it('aceita vários na porta Wi-Fi', () => {
    expect(linkError(state, MODEM_REF, 'WIFI', 'cam', model)).toBeNull()
  })

  it('não deixa usar a porta de uplink do switch', () => {
    expect(linkError(state, 'sw', '1', 'pos', model)).toMatch(/não aceita/)
  })

  it('impede ciclo', () => {
    const withSwitch = fromTopology([
      node({
        id: 'a',
        kind: 'switch',
        portCount: 4,
        uplinkPort: 1,
        parentPort: 'GE',
        children: [
          node({ id: 'b', kind: 'switch', portCount: 4, uplinkPort: 1, parentId: 'a', parentPort: '2' })
        ]
      })
    ])

    expect(linkError(withSwitch, 'b', '3', 'a', model)).toMatch(/depende/)
  })

  it('ligar pela porta Wi-Fi vira ligação sem fio', () => {
    const next = linkNodes(state, MODEM_REF, 'WIFI', 'cam')
    const cam = next.nodes.find((item) => item.ref === 'cam')!

    expect(cam.link).toBe('wifi')
    expect(wireLabel(cam, model)).toBe('Wi-Fi')
  })

  it('remover o switch deixa quem estava nele solto', () => {
    const next = removeNode(state, 'sw')

    expect(next.nodes.map((item) => item.ref)).toEqual(['cam', 'pos'])
    expect(looseNodes(next).map((item) => item.ref)).toEqual(['cam'])
  })

  it('reduzir o switch solta quem ficou sem porta', () => {
    const on8 = linkNodes(setPortCount(state, 'sw', 8), 'sw', '7', 'pos')
    const back = setPortCount(on8, 'sw', 4)

    expect(looseNodes(back).map((item) => item.ref)).toEqual(['pos'])
  })

  it('monta o corpo do PUT com o pai pelo ref e o modem como nulo', () => {
    const payload = toPayload(unlinkNode(state, 'pos'))
    const sw = payload.nodes.find((item) => item.ref === 'sw')!
    const cam = payload.nodes.find((item) => item.ref === 'cam')!

    expect(sw).toMatchObject({ id: 'sw', parentRef: null, parentPort: 'GE', portCount: 4, uplinkPort: 1 })
    expect(cam).toMatchObject({ parentRef: 'sw', parentPort: '2' })
    expect(cam).not.toHaveProperty('ip')
    expect(payload.modemLayout).toEqual(state.modem)
  })

  it('achata a árvore em linhas com o traço e o texto do fio', () => {
    const rows = outlineRows(topology(), model)

    expect(rows.map((row) => [row.prefix, row.wire, row.node.name])).toEqual([
      ['├─ ', 'GE', 'Switch portaria'],
      ['│  └─ ', 'porta 2', 'Câmera hall'],
      ['└─ ', 'Wi-Fi', 'Maquininha']
    ])
  })
})
