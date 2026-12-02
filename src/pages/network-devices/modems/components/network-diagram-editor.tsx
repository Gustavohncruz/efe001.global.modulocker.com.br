import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type PointerEvent as ReactPointerEvent
} from 'react'
import toast from 'react-hot-toast'
import {
  IconLink,
  IconLinkOff,
  IconPointer,
  IconSlash,
  IconTextSize,
  IconTrash
} from '@tabler/icons-react'
import { Button, Checkbox, Input, Select } from '@/components/form'
import { Segmented } from '@/components/common'
import { useTheme } from '@/theme'
import type {
  IDiagram,
  IDiagramAnnotation,
  IModemModel,
  INetworkAsset,
  INetworkNode,
  ModulockerKind,
  NetworkNodeKind
} from '../../types'
import { useServicesModulockerCatalog } from '../services'
import { modulockerKindLabel } from './modulocker-panel-link'
import {
  ANNOTATION_COLORS,
  DIAGRAM,
  KIND_LABELS,
  KIND_PATHS
} from './diagram-tokens'
import {
  GRID,
  MODEM_REF,
  PORT_WIDTH,
  SIZES,
  WIFI_PORT,
  childrenAt,
  downstreamPorts,
  fromTopology,
  isSwitch,
  linkError,
  linkNodes,
  looseNodes,
  minSize,
  modemPortRow,
  parentLabel,
  portAnchors,
  removeNode,
  setPortCount,
  snap,
  stageSize,
  switchPorts,
  unlinkNode,
  type DiagramNode,
  type DiagramState,
  type Point
} from './diagram-model'
import {
  BalloonAction,
  BalloonField,
  DiagramAnnotations,
  DiagramBalloon,
  DiagramModemCard,
  DiagramNodeCard,
  DiagramWireLabels,
  DiagramWires
} from './diagram-parts'

type Tool = 'select' | 'link' | 'text' | 'line'

type Selection =
  | { type: 'node'; ref: string }
  | { type: 'modem' }
  | { type: 'wire'; ref: string }
  | { type: 'annotation'; id: string }
  | null

type Drag =
  | { type: 'move'; ref: string; dx: number; dy: number }
  | { type: 'resize'; ref: string; startX: number; startY: number; w: number; h: number }
  | { type: 'link'; from: string; port: string; anchor: Point }
  | { type: 'text'; id: string; dx: number; dy: number }
  | { type: 'line'; id: string; startX: number; startY: number; origin: { x1: number; y1: number; x2: number; y2: number } }
  | { type: 'handle'; id: string; handle: 1 | 2 }
  | { type: 'draft'; x1: number; y1: number; x2: number; y2: number }

const TOOLS: { value: Tool; label: string; key: string; hint: string; icon: typeof IconPointer }[] = [
  {
    value: 'select',
    label: 'Selecionar',
    key: 'V',
    hint: 'Clique para ver as propriedades. Arraste para mover; o canto redimensiona. Duplo clique no texto edita.',
    icon: IconPointer
  },
  {
    value: 'link',
    label: 'Ligação',
    key: 'L',
    hint: 'Arraste de uma porta livre do modem ou de um switch até o equipamento. Clique num fio para selecionar; Del desliga.',
    icon: IconLink
  },
  {
    value: 'text',
    label: 'Texto',
    key: 'T',
    hint: 'Clique no palco para escrever. Enter confirma.',
    icon: IconTextSize
  },
  {
    value: 'line',
    label: 'Linha',
    key: 'R',
    hint: 'Arraste no palco para traçar a linha. Shift trava na horizontal ou na vertical.',
    icon: IconSlash
  }
]

const PALETTE: { key: string; label: string; detail: string; kind: NetworkNodeKind; portCount?: number }[] = [
  { key: 'switch4', label: 'Switch 4 portas', detail: '4 portas', kind: 'switch', portCount: 4 },
  { key: 'switch8', label: 'Switch 8 portas', detail: '8 portas', kind: 'switch', portCount: 8 },
  { key: 'ip_camera', label: 'Câmera IP', detail: KIND_LABELS.ip_camera, kind: 'ip_camera' },
  { key: 'card_machine', label: 'Máquina de cartão', detail: KIND_LABELS.card_machine, kind: 'card_machine' },
  { key: 'modulocker', label: 'IHM do módulo', detail: KIND_LABELS.modulocker, kind: 'modulocker' }
]

let localSeq = 0

/**
 * @param prefix início da chave
 * @returns chave local, que não colide com os ids do backend
 */
const localKey = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${++localSeq}`

interface ModulockerSerialProps {
  kind: ModulockerKind | null
  value: string | null
  onChange: (value: string) => void
}

/**
 * @param kind tipo escolhido; sem ele o catálogo não é buscado
 * @param value série escolhida
 * @param onChange troca a série
 */
const ModulockerSerialSelect: FC<ModulockerSerialProps> = ({
  kind,
  value,
  onChange
}) => {
  const { catalog, loadingCatalog } = useServicesModulockerCatalog(
    kind ?? undefined
  )

  return (
    <Select
      label="Modulocker"
      value={value ?? ''}
      onChange={onChange}
      placeholder={kind ? 'Selecione' : 'Escolha o tipo primeiro'}
      options={catalog.map((item) => ({
        label: item.description
          ? `${item.serialNumber} — ${item.description}`
          : item.serialNumber,
        value: item.serialNumber
      }))}
      loading={loadingCatalog}
      disabled={!kind}
      searchable
    />
  )
}

interface NetworkDiagramEditorProps {
  serialNumber: string | null
  online: boolean
  topology: INetworkNode[]
  diagram?: IDiagram
  model?: IModemModel
  assets: INetworkAsset[]
  saving: boolean
  onSave: (state: DiagramState) => void
  onDiscard: () => void
}

/**
 * @param serialNumber série do modem
 * @param online presença do modem, no LED do card
 * @param topology árvore gravada, ponto de partida da edição
 * @param diagram posições e anotações gravadas
 * @param model modelo do modem, que decide as portas
 * @param assets inventário, para o switch apontar o equipamento
 * @param saving gravação em andamento
 * @param onSave grava o diagrama; só é chamado sem equipamento solto
 * @param onDiscard sai do editor sem gravar
 */
const NetworkDiagramEditor: FC<NetworkDiagramEditorProps> = ({
  serialNumber,
  online,
  topology,
  diagram,
  model,
  assets,
  saving,
  onSave,
  onDiscard
}) => {
  const { theme } = useTheme()

  const [initial] = useState(() => fromTopology(topology, diagram))

  const [state, setState] = useState<DiagramState>(initial)
  const [tool, setTool] = useState<Tool>('select')
  const [selection, setSelection] = useState<Selection>(null)
  const [editingText, setEditingText] = useState<string>()
  const [drag, setDrag] = useState<Drag | null>(null)
  const [pointer, setPointer] = useState<Point | null>(null)
  const [hint, setHint] = useState<string>()

  const stageRef = useRef<HTMLDivElement>(null)

  const dirty = useMemo(
    () => JSON.stringify(state) !== JSON.stringify(initial),
    [state, initial]
  )

  const { width, height } = stageSize(state)

  const loose = looseNodes(state)

  const stagePoint = (event: { clientX: number; clientY: number }): Point => {
    const rect = stageRef.current!.getBoundingClientRect()

    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  const changeTool = useCallback((value: Tool) => {
    setTool(value)
    setSelection(null)
    setEditingText(undefined)
    setHint(undefined)
  }, [])

  const updateNode = (ref: string, patch: Partial<DiagramNode>) =>
    setState((current) => ({
      ...current,
      nodes: current.nodes.map((node) =>
        node.ref === ref ? { ...node, ...patch } : node
      )
    }))

  const updateAnnotation = (id: string, patch: Partial<IDiagramAnnotation>) =>
    setState((current) => ({
      ...current,
      annotations: current.annotations.map((item) =>
        item.id === id ? ({ ...item, ...patch } as IDiagramAnnotation) : item
      )
    }))

  const removeSelection = useCallback(() => {
    if (!selection) return

    if (selection.type === 'node') {
      const node = state.nodes.find((item) => item.ref === selection.ref)
      setState((current) => removeNode(current, selection.ref))
      if (node && childrenAt(state, node.ref).length)
        toast(`${node.name} removido. O que estava ligado nele ficou solto.`)
    }

    if (selection.type === 'wire')
      setState((current) => unlinkNode(current, selection.ref))

    if (selection.type === 'annotation')
      setState((current) => ({
        ...current,
        annotations: current.annotations.filter(
          (item) => item.id !== selection.id
        )
      }))

    setSelection(null)
  }, [selection, state])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        editingText ||
        target?.closest?.('input, textarea, select, [contenteditable="true"]')
      )
        return

      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault()
        removeSelection()
        return
      }

      if (event.key === 'Escape') {
        changeTool('select')
        return
      }

      if (event.ctrlKey || event.metaKey || event.altKey) return

      const next = TOOLS.find((item) => item.key === event.key.toUpperCase())
      if (next) changeTool(next.value)
    }

    window.addEventListener('keydown', onKey)

    return () => window.removeEventListener('keydown', onKey)
  }, [changeTool, editingText, removeSelection])

  const capture = (event: ReactPointerEvent) => {
    event.preventDefault()
    event.stopPropagation()
    stageRef.current?.setPointerCapture?.(event.pointerId)
  }

  const onCardPointerDown = (
    ref: string,
    event: ReactPointerEvent<HTMLDivElement>
  ) => {
    const point = stagePoint(event)
    const element = event.target as HTMLElement

    if (tool === 'link') {
      event.stopPropagation()
      const port = element.closest<HTMLElement>('[data-port]')?.dataset.port

      if (!port || !downstreamPorts(state, ref, model).includes(port)) {
        setHint(
          'Comece numa porta livre do modem ou de um switch e solte sobre o equipamento.'
        )
        return
      }

      const occupant = childrenAt(state, ref, port)[0]
      if (port !== WIFI_PORT && occupant) {
        setSelection({ type: 'wire', ref: occupant.ref })
        return
      }

      const layout =
        ref === MODEM_REF
          ? state.modem
          : state.nodes.find((item) => item.ref === ref)!.layout
      const row =
        ref === MODEM_REF
          ? modemPortRow(model)
          : switchPorts(state.nodes.find((item) => item.ref === ref)!)
      const anchor = portAnchors(
        layout,
        row,
        ref === MODEM_REF ? PORT_WIDTH.modem : PORT_WIDTH.switch
      )[port]

      capture(event)
      setSelection(null)
      setDrag({ type: 'link', from: ref, port, anchor })
      setPointer(point)
      return
    }

    if (tool !== 'select') return

    capture(event)
    setSelection(ref === MODEM_REF ? { type: 'modem' } : { type: 'node', ref })

    const layout =
      ref === MODEM_REF
        ? state.modem
        : state.nodes.find((item) => item.ref === ref)!.layout

    if (element.closest('[data-resize]'))
      setDrag({
        type: 'resize',
        ref,
        startX: point.x,
        startY: point.y,
        w: layout.w,
        h: layout.h
      })
    else
      setDrag({ type: 'move', ref, dx: point.x - layout.x, dy: point.y - layout.y })
  }

  const onAnnotationPointerDown = (
    id: string,
    event: ReactPointerEvent<Element>,
    handle?: 1 | 2
  ) => {
    const item = state.annotations.find((annotation) => annotation.id === id)
    if (!item) return

    if (tool === 'text' && item.type === 'text') {
      event.preventDefault()
      event.stopPropagation()
      setSelection({ type: 'annotation', id })
      setEditingText(id)
      return
    }

    if (tool !== 'select') return

    const point = stagePoint(event)
    capture(event)
    setSelection({ type: 'annotation', id })

    if (handle) setDrag({ type: 'handle', id, handle })
    else if (item.type === 'text')
      setDrag({ type: 'text', id, dx: point.x - item.x, dy: point.y - item.y })
    else
      setDrag({
        type: 'line',
        id,
        startX: point.x,
        startY: point.y,
        origin: { x1: item.x1, y1: item.y1, x2: item.x2, y2: item.y2 }
      })
  }

  const onWirePointerDown = (ref: string, event: ReactPointerEvent) => {
    if (tool !== 'select' && tool !== 'link') return

    event.stopPropagation()
    setSelection({ type: 'wire', ref })
  }

  const onStagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('[data-balloon]')) return

    const point = stagePoint(event)

    if (tool === 'text') {
      event.preventDefault()
      const id = localKey('text')

      setState((current) => ({
        ...current,
        annotations: [
          ...current.annotations,
          {
            id,
            type: 'text',
            x: snap(point.x),
            y: snap(point.y) - 8,
            text: 'Texto',
            size: 14,
            color: ANNOTATION_COLORS[0],
            bold: false
          }
        ]
      }))
      setSelection({ type: 'annotation', id })
      setEditingText(id)
      return
    }

    if (tool === 'line') {
      capture(event)
      setDrag({
        type: 'draft',
        x1: snap(point.x),
        y1: snap(point.y),
        x2: snap(point.x),
        y2: snap(point.y)
      })
      return
    }

    setSelection(null)
  }

  const onStagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag) return

    const point = stagePoint(event)

    const locked = (fixed: Point) => {
      let x = snap(point.x)
      let y = snap(point.y)

      if (event.shiftKey) {
        if (Math.abs(x - fixed.x) > Math.abs(y - fixed.y)) y = fixed.y
        else x = fixed.x
      }

      return { x, y }
    }

    switch (drag.type) {
      case 'move': {
        const x = Math.max(0, snap(point.x - drag.dx))
        const y = Math.max(GRID / 2, snap(point.y - drag.dy))

        if (drag.ref === MODEM_REF)
          setState((current) => ({ ...current, modem: { ...current.modem, x, y } }))
        else
          setState((current) => ({
            ...current,
            nodes: current.nodes.map((node) =>
              node.ref === drag.ref ? { ...node, layout: { ...node.layout, x, y } } : node
            )
          }))
        break
      }
      case 'resize': {
        const node = state.nodes.find((item) => item.ref === drag.ref)
        const min = minSize(node)
        const w = Math.max(min.w, snap(drag.w + point.x - drag.startX))
        const h = Math.max(min.h, snap(drag.h + point.y - drag.startY))

        if (drag.ref === MODEM_REF)
          setState((current) => ({ ...current, modem: { ...current.modem, w, h } }))
        else
          setState((current) => ({
            ...current,
            nodes: current.nodes.map((item) =>
              item.ref === drag.ref ? { ...item, layout: { ...item.layout, w, h } } : item
            )
          }))
        break
      }
      case 'link':
        setPointer(point)
        break
      case 'text':
        updateAnnotation(drag.id, {
          x: snap(point.x - drag.dx),
          y: snap(point.y - drag.dy)
        })
        break
      case 'line': {
        const dx = snap(point.x - drag.startX)
        const dy = snap(point.y - drag.startY)

        updateAnnotation(drag.id, {
          x1: drag.origin.x1 + dx,
          y1: drag.origin.y1 + dy,
          x2: drag.origin.x2 + dx,
          y2: drag.origin.y2 + dy
        })
        break
      }
      case 'handle': {
        const item = state.annotations.find((annotation) => annotation.id === drag.id)
        if (item?.type !== 'line') break

        const fixed = drag.handle === 1 ? { x: item.x2, y: item.y2 } : { x: item.x1, y: item.y1 }
        const { x, y } = locked(fixed)

        updateAnnotation(
          drag.id,
          drag.handle === 1 ? { x1: x, y1: y } : { x2: x, y2: y }
        )
        break
      }
      case 'draft': {
        const { x, y } = locked({ x: drag.x1, y: drag.y1 })
        setDrag({ ...drag, x2: x, y2: y })
        break
      }
    }
  }

  const targetAt = (event: ReactPointerEvent): string | undefined =>
    document
      .elementsFromPoint(event.clientX, event.clientY)
      .map((element) => (element as HTMLElement).dataset?.ref)
      .find((ref) => ref && ref !== MODEM_REF)

  const onStagePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag) return

    if (drag.type === 'link') {
      const target = targetAt(event)

      if (target) {
        const error = linkError(state, drag.from, drag.port, target, model)

        if (error) toast.error(error)
        else {
          setState((current) => linkNodes(current, drag.from, drag.port, target))
          setSelection({ type: 'node', ref: target })
        }
      }

      setPointer(null)
    }

    if (drag.type === 'draft') {
      if (Math.hypot(drag.x2 - drag.x1, drag.y2 - drag.y1) >= GRID) {
        const id = localKey('line')

        setState((current) => ({
          ...current,
          annotations: [
            ...current.annotations,
            {
              id,
              type: 'line',
              x1: drag.x1,
              y1: drag.y1,
              x2: drag.x2,
              y2: drag.y2,
              color: DIAGRAM.ethernet,
              width: 2,
              dash: false,
              arrow: false
            }
          ]
        }))
        setTool('select')
        setSelection({ type: 'annotation', id })
      }
    }

    setDrag(null)
  }

  const dropFromPalette = (item: (typeof PALETTE)[number], event: PointerEvent) => {
    const rect = stageRef.current?.getBoundingClientRect()
    if (
      !rect ||
      event.clientX < rect.left ||
      event.clientY < rect.top ||
      event.clientX > rect.right ||
      event.clientY > rect.bottom
    )
      return

    const point = stagePoint(event)
    const size = item.kind === 'switch'
      ? item.portCount === 8 ? SIZES.switch8 : SIZES.switch4
      : SIZES.device
    const ref = localKey('node')

    setState((current) => ({
      ...current,
      nodes: [
        ...current.nodes,
        {
          ref,
          name: item.label,
          kind: item.kind,
          link: 'ethernet',
          parent: null,
          uplinkPort: item.kind === 'switch' ? 1 : null,
          portCount: item.portCount ?? null,
          layout: {
            x: Math.max(0, snap(point.x - size.w / 2)),
            y: Math.max(GRID / 2, snap(point.y - 30)),
            w: size.w,
            h: size.h
          },
          trackingCode: null,
          assetId: null,
          ip: null,
          mask: null,
          gateway: null,
          mac: null,
          modulockerKind: null,
          modulockerSerial: null,
          description: null
        }
      ]
    }))
    setTool('select')
    setSelection({ type: 'node', ref })
    toast('Solto no palco. Use a ferramenta Ligação para ligar numa porta.')
  }

  const onPalettePointerDown = (
    item: (typeof PALETTE)[number],
    event: ReactPointerEvent<HTMLDivElement>
  ) => {
    event.preventDefault()

    const source = event.currentTarget
    const ghost = source.cloneNode(true) as HTMLDivElement

    Object.assign(ghost.style, {
      position: 'fixed',
      zIndex: '1000',
      pointerEvents: 'none',
      width: `${source.offsetWidth}px`,
      opacity: '0.85',
      left: `${event.clientX - 20}px`,
      top: `${event.clientY - 20}px`
    })
    document.body.appendChild(ghost)

    const move = (moveEvent: PointerEvent) => {
      ghost.style.left = `${moveEvent.clientX - 20}px`
      ghost.style.top = `${moveEvent.clientY - 20}px`
    }

    const up = (upEvent: PointerEvent) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      ghost.remove()
      dropFromPalette(item, upEvent)
    }

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const commitText = (id: string, text: string) => {
    const value = text.trim()

    if (value) updateAnnotation(id, { text: value.slice(0, 200) })
    else
      setState((current) => ({
        ...current,
        annotations: current.annotations.filter((item) => item.id !== id)
      }))

    setEditingText(undefined)
  }

  const save = () => {
    if (loose.length) {
      toast.error(
        `Ligue ${loose.length === 1 ? `${loose[0].name}` : `os ${loose.length} equipamentos soltos`} antes de salvar: o diagrama só guarda equipamento ligado.`
      )
      setSelection({ type: 'node', ref: loose[0].ref })
      return
    }

    onSave(state)
  }

  const selectedNode =
    selection?.type === 'node'
      ? state.nodes.find((node) => node.ref === selection.ref)
      : undefined
  const selectedWire =
    selection?.type === 'wire'
      ? state.nodes.find((node) => node.ref === selection.ref)
      : undefined
  const selectedAnnotation =
    selection?.type === 'annotation'
      ? state.annotations.find((item) => item.id === selection.id)
      : undefined

  const assetOptions = assets.map((asset) => ({
    label:
      [asset.brand, asset.model, asset.assetTag].filter(Boolean).join(' · ') ||
      asset.kind,
    value: asset.id
  }))

  const colorSwatches = (current: string, onPick: (color: string) => void) => (
    <div className="flex flex-col gap-1">
      <span className="text-[10.5px]" style={{ color: theme.text.opacity }}>
        Cor
      </span>
      <div className="flex gap-1.5">
        {ANNOTATION_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`Cor ${color}`}
            onClick={() => onPick(color)}
            className="h-5 w-5 rounded-full border-2"
            style={{
              backgroundColor: color,
              borderColor: theme.background.primary,
              boxShadow: `0 0 0 ${color === current ? 2 : 1}px ${color === current ? theme.decoration.main : theme.border.secondary}`
            }}
          />
        ))}
      </div>
    </div>
  )

  const activeTool = TOOLS.find((item) => item.value === tool)!

  return (
    <div className="flex flex-col">
      <div
        className="flex flex-wrap items-center gap-3 border-b px-4 py-2"
        style={{ borderColor: theme.border.secondary }}
      >
        <Segmented<Tool>
          value={tool}
          onChange={changeTool}
          options={TOOLS.map((item) => {
            const Icon = item.icon

            return {
              value: item.value,
              label: `${item.label} (${item.key})`,
              icon: <Icon size={16} />
            }
          })}
        />

        <span
          className="flex-1 text-xs"
          style={{ color: hint ? theme.decoration.main : theme.text.opacity }}
        >
          {hint ?? activeTool.hint}
        </span>

        {dirty ? (
          <span className="text-xs font-semibold" style={{ color: theme.text.warning }}>
            ● alterações não salvas
          </span>
        ) : null}

        {loose.length ? (
          <span className="text-xs font-semibold" style={{ color: DIAGRAM.offline }}>
            {loose.length} sem ligação
          </span>
        ) : null}

        <Button
          label="Descartar"
          variant="outline"
          size="sm"
          onClick={onDiscard}
          disabled={saving}
        />

        <Button
          label={saving ? 'Salvando...' : 'Salvar diagrama'}
          size="sm"
          onClick={save}
          disabled={saving || !dirty}
        />
      </div>

      <div className="flex min-h-[560px]">
        <aside
          className="flex w-56 shrink-0 flex-col gap-2 border-r p-3.5"
          style={{ borderColor: theme.border.secondary }}
        >
          <span className="text-xs uppercase" style={{ color: theme.text.opacity }}>
            Equipamentos
          </span>

          {PALETTE.map((item) => {
            const color = item.kind === 'card_machine' ? DIAGRAM.wifi : DIAGRAM.ethernet

            return (
              <div
                key={item.key}
                role="button"
                tabIndex={0}
                aria-label={`Arrastar ${item.label} para o palco`}
                onPointerDown={(event) => onPalettePointerDown(item, event)}
                className="flex cursor-grab touch-none items-center gap-2.5 rounded-xl border px-2.5 py-2 select-none"
                style={{
                  borderColor: theme.border.secondary,
                  backgroundColor: theme.background.primary
                }}
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${color}1f` }}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={color}
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={KIND_PATHS[item.kind]} />
                  </svg>
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-[12.5px] font-semibold">{item.label}</span>
                  <span className="text-[11px]" style={{ color: theme.text.opacity }}>
                    {item.detail}
                  </span>
                </span>
              </div>
            )
          })}

          <span className="mt-1.5 text-[11.5px]" style={{ color: theme.text.opacity }}>
            Arraste para o palco. Removido um switch, o que estava nele fica
            solto para religar com a ferramenta Ligação.
          </span>
        </aside>

        <div
          className="min-w-0 flex-1 overflow-auto"
          style={{ backgroundColor: DIAGRAM.stage }}
        >
          <div
            ref={stageRef}
            className="relative touch-none"
            onPointerDown={onStagePointerDown}
            onPointerMove={onStagePointerMove}
            onPointerUp={onStagePointerUp}
            style={{
              width,
              height,
              cursor:
                tool === 'text' ? 'text' : tool === 'line' || tool === 'link' ? 'crosshair' : 'default',
              backgroundImage: 'radial-gradient(#b9c3d1 1.3px, transparent 1.4px)',
              backgroundSize: `${GRID}px ${GRID}px`
            }}
          >
            <DiagramWires
              state={state}
              model={model}
              width={width}
              height={height}
              selectedWire={selectedWire?.ref}
              highlight={selectedNode?.ref}
              ghost={drag?.type === 'link' && pointer ? { from: drag.anchor, to: pointer } : null}
              onWirePointerDown={onWirePointerDown}
            />

            <DiagramAnnotations
              annotations={state.annotations}
              width={width}
              height={height}
              selectedId={selectedAnnotation?.id}
              editingTextId={editingText}
              onAnnotationPointerDown={onAnnotationPointerDown}
              onTextDoubleClick={(id) => {
                if (tool !== 'select') return
                setSelection({ type: 'annotation', id })
                setEditingText(id)
              }}
              onTextCommit={commitText}
              draftLine={
                drag?.type === 'draft'
                  ? { x1: drag.x1, y1: drag.y1, x2: drag.x2, y2: drag.y2 }
                  : null
              }
            />

            <DiagramWireLabels state={state} model={model} />

            <DiagramModemCard
              state={state}
              model={model}
              serialNumber={serialNumber}
              online={online}
              selected={selection?.type === 'modem'}
              resizable={tool === 'select' && selection?.type === 'modem'}
              onPointerDown={(event) => onCardPointerDown(MODEM_REF, event)}
            />

            {state.nodes.map((node) => (
              <DiagramNodeCard
                key={node.ref}
                state={state}
                node={node}
                loose={!node.parent}
                selected={selectedNode?.ref === node.ref}
                resizable={tool === 'select' && selectedNode?.ref === node.ref}
                onPointerDown={(event) => onCardPointerDown(node.ref, event)}
              />
            ))}

            {selectedNode && !drag ? (
              <DiagramBalloon
                anchor={selectedNode.layout}
                stageWidth={width}
                title={selectedNode.name}
                onClose={() => setSelection(null)}
                footer={
                  <BalloonAction
                    label="Remover"
                    icon={<IconTrash size={13} />}
                    color={DIAGRAM.offline}
                    onClick={removeSelection}
                  />
                }
              >
                <Input
                  name="node-name"
                  label="Nome"
                  value={selectedNode.name}
                  maxLength={120}
                  onChange={(event) =>
                    updateNode(selectedNode.ref, { name: event.target.value })
                  }
                />
                <BalloonField label="Código" value={selectedNode.trackingCode ?? 'gerado ao salvar'} />
                <BalloonField label="Ligado em" value={parentLabel(state, selectedNode, model)} />
                <span className="text-[11px]" style={{ color: theme.text.opacity }}>
                  {selectedNode.parent
                    ? 'Para trocar a ligação, use a ferramenta Ligação.'
                    : 'Sem ligação: use a ferramenta Ligação e arraste de uma porta livre até ele.'}
                </span>

                {isSwitch(selectedNode) ? (
                  <>
                    <Select
                      label="Portas"
                      value={String(selectedNode.portCount ?? 4)}
                      onChange={(value) =>
                        setState((current) =>
                          setPortCount(current, selectedNode.ref, Number(value))
                        )
                      }
                      options={[
                        { value: '4', label: '4 portas' },
                        { value: '8', label: '8 portas' }
                      ]}
                    />
                    <Select
                      label="Uplink na porta"
                      value={String(selectedNode.uplinkPort ?? 1)}
                      onChange={(value) =>
                        updateNode(selectedNode.ref, { uplinkPort: Number(value) })
                      }
                      options={switchPorts(selectedNode)
                        .filter(
                          (port) =>
                            Number(port) === selectedNode.uplinkPort ||
                            !childrenAt(state, selectedNode.ref, port).length
                        )
                        .map((port) => ({ value: port, label: `Porta ${port}` }))}
                    />
                    <Select
                      label="Equipamento do inventário"
                      value={selectedNode.assetId ?? ''}
                      onChange={(value) =>
                        updateNode(selectedNode.ref, { assetId: value || null })
                      }
                      placeholder="Nenhum"
                      options={[{ value: '', label: 'Nenhum' }, ...assetOptions]}
                      searchable
                    />
                  </>
                ) : (
                  <>
                    {(['ip', 'mask', 'gateway', 'mac'] as const).map((field) => (
                      <Input
                        key={field}
                        name={`node-${field}`}
                        label={{ ip: 'IP', mask: 'Máscara', gateway: 'Gateway', mac: 'MAC' }[field]}
                        value={selectedNode[field] ?? ''}
                        maxLength={field === 'mac' ? 24 : 20}
                        onChange={(event) =>
                          updateNode(selectedNode.ref, { [field]: event.target.value || null })
                        }
                      />
                    ))}
                  </>
                )}

                {selectedNode.kind === 'modulocker' ? (
                  <>
                    <Select
                      label="Tipo de Modulocker"
                      value={selectedNode.modulockerKind ?? ''}
                      onChange={(value) =>
                        updateNode(selectedNode.ref, {
                          modulockerKind: (value || null) as ModulockerKind | null,
                          modulockerSerial: null
                        })
                      }
                      placeholder="Selecione"
                      options={Object.entries(modulockerKindLabel).map(
                        ([value, label]) => ({ value, label })
                      )}
                    />
                    <ModulockerSerialSelect
                      kind={selectedNode.modulockerKind}
                      value={selectedNode.modulockerSerial}
                      onChange={(value) =>
                        updateNode(selectedNode.ref, { modulockerSerial: value || null })
                      }
                    />
                  </>
                ) : null}
              </DiagramBalloon>
            ) : null}

            {selectedWire && selectedWire.parent && !drag ? (
              <DiagramBalloon
                anchor={{
                  x: selectedWire.layout.x,
                  y: selectedWire.layout.y - 60,
                  w: selectedWire.layout.w,
                  h: 0
                }}
                stageWidth={width}
                title="Ligação"
                onClose={() => setSelection(null)}
                footer={
                  <BalloonAction
                    label="Desligar"
                    icon={<IconLinkOff size={13} />}
                    color={DIAGRAM.offline}
                    onClick={removeSelection}
                  />
                }
              >
                <BalloonField label="De" value={parentLabel(state, selectedWire, model)} />
                <BalloonField label="Para" value={selectedWire.name} />
                <BalloonField
                  label="Como chega"
                  value={selectedWire.link === 'wifi' ? 'Wi-Fi' : 'Cabo'}
                />
              </DiagramBalloon>
            ) : null}

            {selectedAnnotation && !drag && editingText !== selectedAnnotation.id ? (
              <DiagramBalloon
                anchor={
                  selectedAnnotation.type === 'text'
                    ? { x: selectedAnnotation.x, y: selectedAnnotation.y, w: 160, h: 0 }
                    : {
                        x: Math.min(selectedAnnotation.x1, selectedAnnotation.x2),
                        y: Math.min(selectedAnnotation.y1, selectedAnnotation.y2),
                        w: Math.abs(selectedAnnotation.x2 - selectedAnnotation.x1),
                        h: 0
                      }
                }
                stageWidth={width}
                title={selectedAnnotation.type === 'text' ? 'Texto' : 'Linha'}
                onClose={() => setSelection(null)}
                footer={
                  <BalloonAction
                    label="Remover"
                    icon={<IconTrash size={13} />}
                    color={DIAGRAM.offline}
                    onClick={removeSelection}
                  />
                }
              >
                {selectedAnnotation.type === 'text' ? (
                  <>
                    <Input
                      name="annotation-text"
                      label="Texto"
                      value={selectedAnnotation.text}
                      maxLength={200}
                      onChange={(event) =>
                        updateAnnotation(selectedAnnotation.id, { text: event.target.value })
                      }
                    />
                    <Select
                      label="Tamanho"
                      value={String(selectedAnnotation.size)}
                      onChange={(value) =>
                        updateAnnotation(selectedAnnotation.id, { size: Number(value) })
                      }
                      options={[11, 12, 14, 18, 24, 32].map((size) => ({
                        value: String(size),
                        label: `${size} px`
                      }))}
                    />
                    {colorSwatches(selectedAnnotation.color, (color) =>
                      updateAnnotation(selectedAnnotation.id, { color })
                    )}
                    <Checkbox
                      label="Negrito"
                      checked={selectedAnnotation.bold}
                      onCheck={() =>
                        updateAnnotation(selectedAnnotation.id, { bold: !selectedAnnotation.bold })
                      }
                    />
                  </>
                ) : (
                  <>
                    <Select
                      label="Espessura"
                      value={String(selectedAnnotation.width)}
                      onChange={(value) =>
                        updateAnnotation(selectedAnnotation.id, { width: Number(value) })
                      }
                      options={[1, 2, 3, 4].map((size) => ({
                        value: String(size),
                        label: `${size} px`
                      }))}
                    />
                    {colorSwatches(selectedAnnotation.color, (color) =>
                      updateAnnotation(selectedAnnotation.id, { color })
                    )}
                    <Checkbox
                      label="Tracejada"
                      checked={selectedAnnotation.dash}
                      onCheck={() =>
                        updateAnnotation(selectedAnnotation.id, { dash: !selectedAnnotation.dash })
                      }
                    />
                    <Checkbox
                      label="Seta na ponta"
                      checked={selectedAnnotation.arrow}
                      onCheck={() =>
                        updateAnnotation(selectedAnnotation.id, { arrow: !selectedAnnotation.arrow })
                      }
                    />
                  </>
                )}
              </DiagramBalloon>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}

export { NetworkDiagramEditor }
