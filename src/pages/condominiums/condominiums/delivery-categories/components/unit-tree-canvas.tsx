import { useCallback, useEffect, useMemo, useRef } from 'react'
import { IconFocusCentered, IconMinus, IconPlus } from '@tabler/icons-react'
import { IconButton, OVERLAY_LAYERS, Tooltip } from '@/components/common'
import { usePalette } from '@/theme'
import { withAlpha } from '@/theme/theme'
import type { BoardNode, BoardTree } from '@/pages/condominiums/helpers'
import {
  LEAF_LABEL_SCALE,
  fitView,
  layoutTree,
  toWorld,
  zoomAt,
  type PlacedNode,
  type View
} from '../model/tree-layout'
import type { SelectMode } from '../model/selection-model'

interface UnitTreeCanvasProps {
  tree: BoardTree
  colorOf: (node: BoardNode) => string | null
  inactive?: Set<string>
  readOnly?: boolean
  selection: string[]
  onSelect: (nodeId: string, mode: SelectMode) => void
  onClearSelection: () => void
  onDragOver: (categoryId: string | null) => void
  onDrop: (categoryId: string, nodeIds: string[]) => void
  height?: number
}

interface Pending {
  nodeId: string
  startX: number
  startY: number
  mode: SelectMode
  dragging: boolean
  ids: string[]
  over: string | null
}

const pathOf = (node: BoardNode) => {
  const parts: string[] = []
  for (let p: BoardNode | undefined = node; p?.parent; p = p.parent) parts.unshift(`${p.kind} ${p.value}`.trim())
  return parts.join(' › ')
}

const dropTargetAt = (clientX: number, clientY: number) => {
  const element = document.elementFromPoint(clientX, clientY) as HTMLElement | null
  return element?.closest<HTMLElement>('[data-drop-category]')?.dataset.dropCategory ?? null
}

const UnitTreeCanvas = ({
  tree,
  colorOf,
  inactive,
  readOnly = false,
  selection,
  onSelect,
  onClearSelection,
  onDragOver,
  onDrop,
  height = 520
}: UnitTreeCanvasProps) => {
  const palette = usePalette()
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ghostRef = useRef<HTMLDivElement>(null)
  const view = useRef<View>({ scale: 1, x: 0, y: 0 })
  const pending = useRef<Pending | null>(null)
  const pan = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<number | null>(null)

  const layout = useMemo(() => layoutTree(tree), [tree])
  const selected = useMemo(() => new Set(selection), [selection])

  const colors = useMemo(
    () => ({
      surface: palette.background.secondary,
      fg: palette.text.primary,
      muted: palette.text.opacity ?? palette.text.primary,
      line: palette.border.secondary,
      accent: palette.decoration.main,
      rootFill: palette.text.primary,
      rootText: palette.background.secondary
    }),
    [palette]
  )

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const W = wrap.clientWidth
    const H = height
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
    }
    canvas.style.width = `${W}px`
    canvas.style.height = `${H}px`

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = colors.surface
    ctx.fillRect(0, 0, W, H)

    const { scale, x: ox, y: oy } = view.current
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy)

    const family = getComputedStyle(document.body).fontFamily || 'sans-serif'
    const font = (weight: number, px: number) => {
      ctx.font = `${weight} ${px}px ${family}`
    }
    const fit = (text: string, max: number) => {
      if (ctx.measureText(text).width <= max) return text
      let out = text
      while (out.length > 1 && ctx.measureText(`${out}…`).width > max) out = out.slice(0, -1)
      return `${out}…`
    }
    const rr = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath()
      ctx.moveTo(x + r, y)
      ctx.arcTo(x + w, y, x + w, y + h, r)
      ctx.arcTo(x + w, y + h, x, y + h, r)
      ctx.arcTo(x, y + h, x, y, r)
      ctx.arcTo(x, y, x + w, y, r)
      ctx.closePath()
    }

    ctx.strokeStyle = colors.line
    ctx.lineWidth = 1.2 / Math.max(scale, 0.4)
    for (const edge of layout.edges) {
      const my = edge.y1 + (edge.y2 - edge.y1) / 2
      ctx.beginPath()
      ctx.moveTo(edge.x1, edge.y1)
      ctx.lineTo(edge.x1, my)
      ctx.lineTo(edge.x2, my)
      ctx.lineTo(edge.x2, edge.y2)
      ctx.stroke()
    }

    const dragged = pending.current?.dragging ? new Set(pending.current.ids) : null
    const showLeafLabels = scale >= LEAF_LABEL_SCALE

    for (const placed of layout.nodes) {
      const { node, x, y, w, h, type } = placed
      ctx.textBaseline = 'alphabetic'

      if (type === 'root') {
        rr(x, y, w, h, 8)
        ctx.fillStyle = colors.rootFill
        ctx.fill()
        ctx.textAlign = 'center'
        font(600, 9)
        ctx.fillStyle = colors.rootText
        ctx.globalAlpha = 0.7
        ctx.fillText('CONDOMÍNIO', x + w / 2, y + 16)
        ctx.globalAlpha = 1
        font(600, 14)
        ctx.fillText(fit(node.value.toUpperCase(), w - 20), x + w / 2, y + 34)
        continue
      }

      const owner = colorOf(node)
      const isSelected = selected.has(node.id)
      const isDragged = !!dragged?.has(node.id)

      rr(x, y, w, h, type === 'leaf' ? 4 : 7)
      ctx.fillStyle = owner ? withAlpha(owner, isDragged ? 0.4 : 0.18) : colors.surface
      ctx.fill()
      ctx.lineWidth = (isSelected ? 2.5 : 1.1) / Math.max(scale, 0.5)
      ctx.strokeStyle = isSelected ? colors.accent : owner ?? colors.line
      const isInactive = !!inactive?.has(node.id)
      if (isInactive) ctx.setLineDash([3 / Math.max(scale, 0.5), 2 / Math.max(scale, 0.5)])
      ctx.stroke()
      ctx.setLineDash([])
      if (isInactive) {
        ctx.beginPath()
        ctx.moveTo(x + 2, y + h - 2)
        ctx.lineTo(x + w - 2, y + 2)
        ctx.strokeStyle = colors.muted
        ctx.lineWidth = 1 / Math.max(scale, 0.5)
        ctx.stroke()
      }

      if (type === 'node') {
        ctx.textAlign = 'left'
        font(600, 9)
        ctx.fillStyle = colors.muted
        ctx.fillText(fit(node.kind.toUpperCase(), w - 20), x + 10, y + 16)
        font(700, 14)
        ctx.fillStyle = colors.fg
        ctx.fillText(fit(node.value, w - 50), x + 10, y + 34)
        font(500, 11)
        ctx.fillStyle = colors.muted
        ctx.textAlign = 'right'
        ctx.fillText(String(node.leafCount), x + w - 8, y + 34)
      } else if (showLeafLabels) {
        ctx.textAlign = 'center'
        font(600, 10)
        ctx.fillStyle = colors.fg
        ctx.fillText(fit(node.value, w - 6), x + w / 2, y + h / 2 + 3.5)
      }
    }
  }, [layout, colors, colorOf, inactive, selected, height])

  const fit = useCallback(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    view.current = fitView(layout, wrap.clientWidth, height)
    draw()
  }, [layout, height, draw])

  useEffect(() => {
    fit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout])

  useEffect(() => {
    draw()
  }, [draw])

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => draw())
    observer.observe(wrap)
    return () => observer.disconnect()
  }, [draw])

  const zoomBy = useCallback((factor: number, px?: number, py?: number) => {
    const wrap = wrapRef.current
    if (!wrap) return
    view.current = zoomAt(view.current, factor, px ?? wrap.clientWidth / 2, py ?? height / 2)
    draw()
  }, [draw, height])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      const rect = canvas.getBoundingClientRect()
      zoomBy(Math.exp(-event.deltaY * 0.0015), event.clientX - rect.left, event.clientY - rect.top)
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [zoomBy])

  const pointAt = (event: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  const hitAt = (px: number, py: number): PlacedNode | null => {
    const p = toWorld(view.current, px, py)
    for (let i = layout.nodes.length - 1; i >= 0; i--) {
      const placed = layout.nodes[i]
      if (placed.type === 'root') continue
      if (p.x >= placed.x && p.x <= placed.x + placed.w && p.y >= placed.y && p.y <= placed.y + placed.h) {
        return placed
      }
    }
    return null
  }

  const moveGhost = (event: React.PointerEvent, text: string | null) => {
    const ghost = ghostRef.current
    if (!ghost) return
    if (text === null) {
      ghost.style.display = 'none'
      return
    }
    ghost.textContent = text
    ghost.style.display = 'block'
    ghost.style.left = `${event.clientX + 14}px`
    ghost.style.top = `${event.clientY + 14}px`
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    const p = pointAt(event)
    pointers.current.set(event.pointerId, p)

    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinch.current = Math.hypot(a.x - b.x, a.y - b.y)
      pending.current = null
      pan.current = null
      return
    }

    const hit = hitAt(p.x, p.y)
    if (hit) {
      const mode: SelectMode = event.shiftKey ? 'range' : event.ctrlKey || event.metaKey ? 'toggle' : 'single'
      pending.current = {
        nodeId: hit.node.id,
        startX: p.x,
        startY: p.y,
        mode,
        dragging: false,
        ids: selected.has(hit.node.id) ? selection : [hit.node.id],
        over: null
      }
      return
    }
    pan.current = { x: p.x, y: p.y, moved: false }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const p = pointAt(event)
    if (pointers.current.has(event.pointerId)) pointers.current.set(event.pointerId, p)

    if (pinch.current !== null && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      const distance = Math.hypot(a.x - b.x, a.y - b.y)
      if (pinch.current > 0) zoomBy(distance / pinch.current, (a.x + b.x) / 2, (a.y + b.y) / 2)
      pinch.current = distance
      return
    }

    const current = pending.current
    if (current) {
      if (!readOnly && !current.dragging && Math.hypot(p.x - current.startX, p.y - current.startY) > 5) {
        current.dragging = true
        draw()
      }
      if (current.dragging) {
        const over = dropTargetAt(event.clientX, event.clientY)
        if (over !== current.over) {
          current.over = over
          onDragOver(over)
        }
        const count = current.ids.length
        const node = tree.byId.get(current.nodeId)
        moveGhost(event, count > 1 ? `${count} itens selecionados` : node ? pathOf(node) : '')
        if (event.clientY > window.innerHeight - 70) window.scrollBy(0, 14)
        else if (event.clientY < 70) window.scrollBy(0, -14)
      }
      return
    }

    if (pan.current) {
      const dx = p.x - pan.current.x
      const dy = p.y - pan.current.y
      if (Math.abs(dx) + Math.abs(dy) > 2) pan.current.moved = true
      view.current = { ...view.current, x: view.current.x + dx, y: view.current.y + dy }
      pan.current.x = p.x
      pan.current.y = p.y
      draw()
      return
    }

    const hover = hitAt(p.x, p.y)
    const canvas = event.currentTarget
    canvas.style.cursor = hover ? 'pointer' : 'grab'
    const title = hover ? `${pathOf(hover.node)} · ${hover.node.leafCount} unidade(s)` : ''
    if (canvas.title !== title) canvas.title = title
  }

  const finishPointer = (commit: boolean) => (event: React.PointerEvent<HTMLCanvasElement>) => {
    pointers.current.delete(event.pointerId)
    if (pointers.current.size < 2) pinch.current = null

    const current = pending.current
    const panned = pan.current
    pending.current = null
    pan.current = null
    moveGhost(event, null)

    if (current?.dragging) {
      onDragOver(null)
      if (commit && current.over) onDrop(current.over, current.ids)
      draw()
      return
    }
    if (!commit) return
    if (current) onSelect(current.nodeId, current.mode)
    else if (panned && !panned.moved) onClearSelection()
  }

  return (
    <div
      ref={wrapRef}
      className="relative w-full overflow-hidden rounded-lg border"
      style={{ borderColor: palette.border.secondary }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Árvore de unidades do condomínio"
        className="block touch-none select-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointer(true)}
        onPointerCancel={finishPointer(false)}
      />
      <div className="absolute top-2 right-2 flex gap-1">
        <Tooltip text="Aproximar (Ctrl + roda)">
          <IconButton aria-label="Aproximar" onClick={() => zoomBy(1.25)}>
            <IconPlus size={18} color={palette.text.primary} />
          </IconButton>
        </Tooltip>
        <Tooltip text="Afastar (Ctrl + roda)">
          <IconButton aria-label="Afastar" onClick={() => zoomBy(0.8)}>
            <IconMinus size={18} color={palette.text.primary} />
          </IconButton>
        </Tooltip>
        <Tooltip text="Ajustar à área">
          <IconButton aria-label="Ajustar" onClick={fit}>
            <IconFocusCentered size={18} color={palette.text.primary} />
          </IconButton>
        </Tooltip>
      </div>
      <div
        ref={ghostRef}
        className="pointer-events-none fixed hidden rounded-md px-3 py-1.5 text-xs font-semibold shadow"
        style={{ background: palette.decoration.main, color: palette.white, zIndex: OVERLAY_LAYERS.popover }}
      />
    </div>
  )
}

export { UnitTreeCanvas }
