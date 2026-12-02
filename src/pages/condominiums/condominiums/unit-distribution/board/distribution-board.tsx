import { useCallback, useEffect, useMemo, useRef } from 'react'
import { usePalette } from '@/theme'
import { withAlpha } from '@/theme/theme'
import type { BuilderBox } from '@/components/common/module-builder/transformers'
import {
  CAB,
  CABINET_H,
  G,
  M,
  layoutBoard,
  type BoardLayout,
  type LockerColumn
} from './board-layout'
import {
  coveredCount,
  covers,
  isUnder,
  linkNode,
  pathLabel,
  plural,
  unitsLabel,
  type BoardTree
} from '@/pages/condominiums/helpers'

export interface BoardLocker {
  serialNumber: string
  description?: string
  /** um conjunto de portas por módulo, como `modulesToBuilderSets` devolve */
  sets: { data: BuilderBox[]; startKey: number }[]
}

interface DistributionBoardProps {
  tree: BoardTree
  lockers: BoardLocker[]
  links: Record<string, string[]>
  onLink: (serialNumber: string, nodeId: string) => void
  onUnlink: (serialNumber: string, nodeId: string) => void
}

/** Destaque do armário, o mesmo do module-builder. */
const LOCKER_HIGHLIGHT = '#FC8803'

const DOOR_ROWS: Record<string, number> = {
  M: 2, G: 3, GG: 4, XG: 7, MT: 2, Control: 3
}

type Hit =
  | { type: 'node'; id: string; x: number; y: number; w: number; h: number; draggable: boolean }
  | { type: 'unlink'; serial: string; id: string; x: number; y: number; w: number; h: number }
  | { type: 'locker'; serial: string; x: number; y: number; w: number; h: number }

interface DragState {
  id: string
  x: number
  y: number
  startX: number
  startY: number
  moved: boolean
  over: string | null
  noop: boolean
}

const DistributionBoard = ({
  tree,
  lockers,
  links,
  onLink,
  onUnlink
}: DistributionBoardProps) => {
  const palette = usePalette()
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hits = useRef<Hit[]>([])
  const drag = useRef<DragState | null>(null)
  const pan = useRef<{ x: number; y: number; touch: boolean } | null>(null)
  const hover = useRef<{ serial: string | null; unlink: string | null }>({ serial: null, unlink: null })
  const layoutRef = useRef<BoardLayout | null>(null)

  const colors = useMemo(
    () => ({
      surface: palette.background.secondary,
      grid: withAlpha(palette.border.secondary, 0.35),
      fg: palette.text.primary,
      muted: palette.text.opacity ?? palette.text.primary,
      line: palette.border.secondary,
      accent: palette.decoration.main,
      accentSoft: palette.decoration.opacity ?? palette.background.primary,
      chip: palette.background.primary,
      rootFill: palette.text.primary,
      rootText: palette.background.secondary
    }),
    [palette]
  )

  const lockerBySerial = useMemo(
    () => new Map(lockers.map((locker) => [locker.serialNumber, locker])),
    [lockers]
  )

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const layout = layoutBoard(
      tree,
      lockers.map((locker) => ({ serialNumber: locker.serialNumber, modules: locker.sets.length })),
      links,
      wrap.clientWidth
    )
    layoutRef.current = layout

    const dpr = window.devicePixelRatio || 1
    const W = layout.width
    const H = layout.height
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
    }
    canvas.style.width = `${W}px`
    canvas.style.height = `${H}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const family = getComputedStyle(document.body).fontFamily || 'sans-serif'
    const font = (weight: number, px: number, mono = false) => {
      ctx.font = `${weight} ${px}px ${mono ? 'ui-monospace, Menlo, monospace' : family}`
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
    const elbow = (x1: number, y1: number, x2: number, y2: number) => {
      const my = y1 + (y2 - y1) / 2
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x1, my)
      ctx.lineTo(x2, my)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }
    const grip = (x: number, y: number, color: string) => {
      ctx.fillStyle = color
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) ctx.fillRect(x + c * 4, y + r * 4, 2, 2)
    }

    const currentDrag = drag.current
    const hoverSerial = currentDrag ? null : hover.current.serial
    const nodeState = (id: string) => {
      const node = tree.byId.get(id)
      if (!node) return ''
      if (currentDrag?.moved && isUnder(node, currentDrag.id)) return 'drag'
      if (hoverSerial && (links[hoverSerial] ?? []).length && covers(links[hoverSerial], node)) return 'covered'
      return ''
    }

    const nextHits: Hit[] = []

    ctx.fillStyle = colors.surface
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = colors.grid
    for (let x = 12; x < W; x += 20) for (let y = 12; y < H; y += 20) ctx.fillRect(x, y, 1.5, 1.5)

    // árvore
    ctx.strokeStyle = colors.line
    ctx.lineWidth = 1.5
    layout.edges.forEach((edge) => elbow(edge.x1, edge.y1, edge.x2, edge.y2))

    for (const placed of layout.nodes) {
      const { node, x, y, w, h } = placed
      ctx.textBaseline = 'alphabetic'

      if (placed.type === 'root') {
        rr(x, y, w, h, 8)
        ctx.fillStyle = colors.rootFill
        ctx.fill()
        ctx.textAlign = 'center'
        font(600, 9)
        ctx.fillStyle = colors.rootText
        ctx.globalAlpha = 0.7
        ctx.fillText('CONDOMÍNIO', x + w / 2, y + 17)
        ctx.globalAlpha = 1
        font(600, 14)
        ctx.fillText(fit(node.value.toUpperCase(), w - 20), x + w / 2, y + 35)
        continue
      }

      const state = nodeState(node.id)
      rr(x, y, w, h, placed.type === 'group' ? 8 : 7)
      ctx.fillStyle = state ? colors.accentSoft : colors.surface
      ctx.fill()
      ctx.lineWidth = state ? 2 : 1.2
      ctx.strokeStyle = state ? colors.accent : colors.line
      ctx.stroke()

      if (placed.type === 'node') {
        if (placed.draggable) grip(x + 9, y + h / 2 - 5, state ? colors.accent : colors.muted)
        ctx.textAlign = 'left'
        font(600, 9)
        ctx.fillStyle = colors.muted
        ctx.fillText(fit(node.kind.toUpperCase(), w - 34), x + 24, y + 17)
        font(700, 15)
        ctx.fillStyle = colors.fg
        ctx.fillText(fit(node.value, w - 60), x + 24, y + 35)
        font(500, 11)
        ctx.fillStyle = colors.muted
        ctx.textAlign = 'right'
        ctx.fillText(String(node.leafCount), x + w - 10, y + 35)
      } else if (node.group) {
        if (placed.draggable) grip(x + 9, y + 12, state ? colors.accent : colors.muted)
        const left = x + (placed.draggable ? 24 : 12)
        const count = String(node.group.values.length)
        font(600, 11, true)
        const cw = ctx.measureText(count).width + 12

        ctx.textAlign = 'left'
        font(700, 10)
        ctx.fillStyle = colors.fg
        ctx.fillText(fit(plural(node.group.kind), x + w - cw - 14 - left), left, y + 21)

        font(600, 11, true)
        rr(x + w - cw - 8, y + 9, cw, 17, 8.5)
        ctx.fillStyle = state ? colors.accent : colors.chip
        ctx.fill()
        ctx.fillStyle = state ? '#FFFFFF' : colors.fg
        ctx.textAlign = 'center'
        ctx.fillText(count, x + w - cw / 2 - 8, y + 21.5)

        font(500, 11, true)
        ctx.fillStyle = colors.muted
        ctx.textAlign = 'left'
        const maxW = w - 22
        const lines: string[] = []
        let line = ''
        let shown = 0
        for (const value of node.group.values) {
          const next = line ? `${line}  ${value}` : value
          if (ctx.measureText(next).width > maxW) {
            lines.push(line)
            if (lines.length === 3) break
            line = value
          } else {
            line = next
          }
          shown++
        }
        if (lines.length < 3 && line) lines.push(line)
        if (shown < node.group.values.length && lines.length) {
          lines[lines.length - 1] = fit(`${lines[lines.length - 1]} …`, maxW)
        }
        lines.slice(0, 3).forEach((text, i) => ctx.fillText(text, x + 11, y + 44 + i * 16))
      }

      nextHits.push({ type: 'node', id: node.id, x, y, w, h, draggable: placed.draggable })
    }

    // divisória
    const divY = layout.dividerY
    ctx.strokeStyle = colors.line
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(G.PAD, divY)
    ctx.lineTo(W - G.PAD, divY)
    ctx.stroke()
    ctx.setLineDash([])
    font(600, 11)
    const title = 'MODULOCKERS DO CONDOMÍNIO'
    const tw = ctx.measureText(title).width + 20
    ctx.fillStyle = colors.surface
    ctx.fillRect(W / 2 - tw / 2, divY - 9, tw, 18)
    ctx.fillStyle = colors.muted
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(title, W / 2, divY + 1)
    ctx.textBaseline = 'alphabetic'

    const drawCabinet = (column: LockerColumn, highlight: string | null) => {
      const locker = lockerBySerial.get(column.serialNumber)
      const sets = locker?.sets.length ? locker.sets : [{ data: [], startKey: 1 }]
      const cx = column.x + column.w / 2
      const top = column.y
      const w = column.cabinetW
      const h = CABINET_H
      const x = cx - w / 2
      const moduleW = CAB.COL_W * 2 + 1

      rr(x, top, w, h, 2)
      const body = ctx.createLinearGradient(0, top, 0, top + h)
      body.addColorStop(0, '#b4b4b4')
      body.addColorStop(1, '#6a6a6a')
      ctx.fillStyle = body
      ctx.fill()
      ctx.fillStyle = '#4a4a4a'
      ctx.fillRect(x + 4, top + h, 8, 4)
      ctx.fillRect(x + w - 12, top + h, 8, 4)

      sets.forEach((set, mi) => {
        const mx = x + CAB.FRAME + mi * (moduleW + CAB.MODULE_GAP)
        let col = 0
        let row = 0
        let number = set.startKey
        let cell = 0
        for (const box of set.data) {
          if (box.value === 'merged') continue
          cell++
          const span = DOOR_ROWS[box.value] ?? 1
          if (row + span > CAB.ROWS) {
            col++
            row = 0
          }
          if (col > 1) break
          const dx = mx + col * (CAB.COL_W + 1)
          const dy = top + CAB.FRAME + row * (CAB.ROW_H + 1)
          const dh = span * CAB.ROW_H + (span - 1)
          row += span

          if (box.value === 'empty') {
            ctx.fillStyle = '#000000'
            ctx.fillRect(dx, dy, CAB.COL_W, dh)
            if (cell === 15) {
              ctx.fillStyle = colors.accent
              ctx.fillRect(dx + 4, dy + dh / 2 - 1, CAB.COL_W - 8, 2)
            }
            continue
          }
          if (box.value === 'Control') {
            const control = ctx.createLinearGradient(0, dy, 0, dy + dh)
            control.addColorStop(0.3, '#454545')
            control.addColorStop(0.56, '#666666')
            control.addColorStop(0.9, '#7a7a7a')
            ctx.fillStyle = control
            ctx.fillRect(dx, dy, CAB.COL_W, dh)
            rr(dx + 5, dy + 5, CAB.COL_W - 10, dh - 10, 2)
            ctx.fillStyle = '#10161d'
            ctx.fill()
            continue
          }
          ctx.fillStyle = 'rgba(0,0,0,.09)'
          ctx.fillRect(dx, dy, CAB.COL_W, dh)
          ctx.strokeStyle = '#606060'
          ctx.lineWidth = 1
          ctx.strokeRect(dx + 0.5, dy + 0.5, CAB.COL_W - 1, dh - 1)
          ctx.fillStyle = 'rgba(255,255,255,.62)'
          font(600, 7)
          ctx.textAlign = 'right'
          ctx.textBaseline = 'top'
          ctx.fillText(String(number++), dx + CAB.COL_W - 3, dy + 2)
          ctx.textBaseline = 'alphabetic'
        }
      })

      if (highlight) {
        ctx.lineWidth = 3
        ctx.strokeStyle = highlight
        rr(x - 4, top - 4, w + 8, h + 12, 4)
        ctx.stroke()
      }
    }

    const drawMini = (column: LockerColumn) => {
      const { mini } = column
      const cx = column.x + column.w / 2
      const top = column.miniY
      const ox = cx - mini.w / 2
      const oy = top + 18
      const nodeY = (rel: number) => oy + rel * M.ROW

      if (mini.empty) {
        ctx.strokeStyle = colors.line
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(cx, top - 8)
        ctx.lineTo(cx, oy)
        ctx.stroke()
        rr(ox, oy, mini.w, M.EMPTY_H, 6)
        ctx.fillStyle = colors.surface
        ctx.fill()
        ctx.setLineDash([4, 3])
        ctx.strokeStyle = colors.line
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.setLineDash([])
        font(500, 12)
        ctx.fillStyle = colors.muted
        ctx.textAlign = 'center'
        ctx.fillText('Todas as unidades (padrão)', cx, oy + 19)
        return
      }

      const roots = mini.nodes.filter((node) => node.root)
      const busY = oy - 10
      ctx.strokeStyle = colors.accent
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(cx, top - 8)
      ctx.lineTo(cx, busY)
      const xs = roots.map((node) => ox + node.x).concat(cx)
      ctx.moveTo(Math.min(...xs), busY)
      ctx.lineTo(Math.max(...xs), busY)
      roots.forEach((node) => {
        ctx.moveTo(ox + node.x, busY)
        ctx.lineTo(ox + node.x, oy)
      })
      ctx.stroke()

      ctx.strokeStyle = colors.line
      ctx.lineWidth = 1.2
      mini.nodes.forEach((node) => {
        if (node.parent) {
          elbow(ox + node.parent.x, nodeY(node.parent.rel) + node.parent.h, ox + node.x, nodeY(node.rel))
        }
      })

      for (const node of mini.nodes) {
        const x = ox + node.x - node.w / 2
        const y = nodeY(node.rel)
        ctx.textAlign = 'center'

        if (node.type === 'more') {
          rr(x, y, node.w, node.h, 5)
          ctx.setLineDash([3, 3])
          ctx.strokeStyle = colors.line
          ctx.lineWidth = 1
          ctx.stroke()
          ctx.setLineDash([])
          font(600, 11)
          ctx.fillStyle = colors.muted
          ctx.fillText(`+${node.count}`, x + node.w / 2, y + 20)
          continue
        }

        if (node.type === 'group' && node.node?.group) {
          rr(x, y, node.w, node.h, 6)
          ctx.fillStyle = colors.chip
          ctx.fill()
          font(600, 8)
          ctx.fillStyle = colors.muted
          ctx.fillText(fit(plural(node.node.group.kind), node.w - 8), x + node.w / 2, y + 14)
          font(600, 14, true)
          ctx.fillStyle = colors.fg
          ctx.fillText(String(node.node.group.values.length), x + node.w / 2, y + 32)
          continue
        }

        if (!node.node) continue
        rr(x, y, node.w, node.h, 6)
        ctx.fillStyle = node.root ? colors.accentSoft : colors.surface
        ctx.fill()
        ctx.lineWidth = node.root ? 1.8 : 1
        ctx.strokeStyle = node.root ? colors.accent : colors.line
        ctx.stroke()
        // Vínculo abaixo do primeiro nível leva o pai junto: "Bloco D" sozinho
        // é ambíguo quando cada torre tem o seu.
        const owner = node.root && node.node.depth > 1 ? node.node.parent : undefined
        font(600, 8)
        ctx.fillStyle = colors.muted
        ctx.fillText(
          fit((owner ? `${owner.kind} ${owner.value}` : node.node.kind).toUpperCase(), node.w - 10),
          x + node.w / 2,
          y + 12
        )
        font(700, owner ? 11 : 12)
        ctx.fillStyle = colors.fg
        ctx.fillText(
          fit(owner ? `${node.node.kind} ${node.node.value}` : node.node.value, node.w - 10),
          x + node.w / 2,
          y + 26
        )

        if (node.root) {
          const bx = x + node.w - 3
          const by = y + 3
          const r = 9
          const hot = hover.current.unlink === `${column.serialNumber}:${node.node.id}`
          ctx.beginPath()
          ctx.arc(bx, by, r, 0, Math.PI * 2)
          ctx.fillStyle = hot ? colors.accent : colors.surface
          ctx.fill()
          ctx.lineWidth = 1.2
          ctx.strokeStyle = hot ? colors.accent : colors.muted
          ctx.stroke()
          ctx.strokeStyle = hot ? '#FFFFFF' : colors.muted
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.moveTo(bx - 3.5, by - 3.5)
          ctx.lineTo(bx + 3.5, by + 3.5)
          ctx.moveTo(bx + 3.5, by - 3.5)
          ctx.lineTo(bx - 3.5, by + 3.5)
          ctx.stroke()
          nextHits.push({ type: 'unlink', serial: column.serialNumber, id: node.node.id, x: bx - r - 2, y: by - r - 2, w: 2 * r + 4, h: 2 * r + 4 })
        }
      }
    }

    for (const column of layout.lockers) {
      const isTarget = !!currentDrag?.moved && currentDrag.over === column.serialNumber
      const highlight = isTarget
        ? currentDrag!.noop ? colors.muted : LOCKER_HIGHLIGHT
        : hoverSerial === column.serialNumber ? LOCKER_HIGHLIGHT : null
      drawCabinet(column, highlight)

      const cx = column.x + column.w / 2
      ctx.textAlign = 'center'
      font(600, 13, true)
      ctx.fillStyle = colors.fg
      ctx.fillText(column.serialNumber, cx, column.labelsY + 14)
      font(400, 12)
      ctx.fillStyle = colors.muted
      ctx.fillText(fit(lockerBySerial.get(column.serialNumber)?.description ?? '', column.w - 20), cx, column.labelsY + 31)

      drawMini(column)

      const covered = coveredCount(links[column.serialNumber] ?? [], tree)
      font(500, 11)
      ctx.textAlign = 'center'
      ctx.fillStyle = covered < tree.total ? colors.accent : colors.muted
      ctx.fillText(`${covered} de ${tree.total} unidades`, cx, column.countY)

      nextHits.push({ type: 'locker', serial: column.serialNumber, x: column.x + 4, y: column.y - 8, w: column.w - 8, h: column.bottom - column.y + 8 })
    }

    if (currentDrag?.moved) {
      const node = tree.byId.get(currentDrag.id)
      if (node) {
        const text = `${pathLabel(node)} · ${unitsLabel(node)}`
        font(600, 12)
        const w = ctx.measureText(text).width + 24
        ctx.globalAlpha = 0.92
        rr(currentDrag.x - w / 2, currentDrag.y - 16, w, 32, 8)
        ctx.fillStyle = colors.accent
        ctx.fill()
        ctx.globalAlpha = 1
        ctx.fillStyle = '#FFFFFF'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(text, currentDrag.x, currentDrag.y + 1)
        ctx.textBaseline = 'alphabetic'
        if (currentDrag.over && currentDrag.noop) {
          font(500, 11)
          ctx.fillStyle = colors.fg
          ctx.fillText('já atendido por esse modulocker', currentDrag.x, currentDrag.y + 32)
        }
      }
    }

    hits.current = nextHits
  }, [tree, lockers, links, colors, lockerBySerial])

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

  const pointAt = (event: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  const hitAt = (p: { x: number; y: number }, types: Hit['type'][]) => {
    for (let i = hits.current.length - 1; i >= 0; i--) {
      const hit = hits.current[i]
      if (!types.includes(hit.type)) continue
      if (p.x >= hit.x && p.x <= hit.x + hit.w && p.y >= hit.y && p.y <= hit.y + hit.h) return hit
    }
    return null
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const p = pointAt(event)
    const hit = hitAt(p, ['unlink', 'node'])

    if (hit?.type === 'unlink') {
      onUnlink(hit.serial, hit.id)
      return
    }

    event.currentTarget.setPointerCapture(event.pointerId)

    if (hit?.type === 'node' && hit.draggable) {
      drag.current = { id: hit.id, x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false, over: null, noop: false }
      event.currentTarget.style.cursor = 'grabbing'
      return
    }

    pan.current = { x: event.clientX, y: event.clientY, touch: event.pointerType !== 'mouse' }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const p = pointAt(event)
    const wrap = wrapRef.current

    if (drag.current) {
      const current = drag.current
      current.x = p.x
      current.y = p.y
      if (!current.moved && Math.hypot(p.x - current.startX, p.y - current.startY) > 5) current.moved = true

      const locker = hitAt(p, ['locker'])
      current.over = locker?.type === 'locker' ? locker.serial : null
      const node = tree.byId.get(current.id)
      current.noop = !!(current.over && node && linkNode(links[current.over] ?? [], node, tree).kind !== 'added')

      if (event.clientY > window.innerHeight - 70) window.scrollBy(0, 14)
      else if (event.clientY < 70) window.scrollBy(0, -14)
      if (wrap) {
        const rect = wrap.getBoundingClientRect()
        if (event.clientX > rect.right - 50) wrap.scrollLeft += 14
        else if (event.clientX < rect.left + 50) wrap.scrollLeft -= 14
      }
      draw()
      return
    }

    if (pan.current) {
      if (wrap) wrap.scrollLeft -= event.clientX - pan.current.x
      if (pan.current.touch) window.scrollBy(0, -(event.clientY - pan.current.y))
      pan.current.x = event.clientX
      pan.current.y = event.clientY
      return
    }

    const unlink = hitAt(p, ['unlink'])
    const node = hitAt(p, ['node'])
    const locker = hitAt(p, ['locker'])
    const nextUnlink = unlink?.type === 'unlink' ? `${unlink.serial}:${unlink.id}` : null
    const nextSerial = locker?.type === 'locker' ? locker.serial : null
    event.currentTarget.style.cursor = unlink
      ? 'pointer'
      : node?.type === 'node' && node.draggable ? 'grab' : 'default'

    if (nextUnlink !== hover.current.unlink || nextSerial !== hover.current.serial) {
      hover.current = { serial: nextSerial, unlink: nextUnlink }
      draw()
    }
  }

  const finishPointer = (commit: boolean) => (event: React.PointerEvent<HTMLCanvasElement>) => {
    const current = drag.current
    drag.current = null
    pan.current = null
    event.currentTarget.style.cursor = 'default'
    if (current) {
      if (commit && current.moved && current.over) onLink(current.over, current.id)
      draw()
    }
  }

  const handlePointerLeave = () => {
    if (drag.current || (!hover.current.serial && !hover.current.unlink)) return
    hover.current = { serial: null, unlink: null }
    draw()
  }

  return (
    <div
      ref={wrapRef}
      className="w-full overflow-x-auto overflow-y-hidden rounded-lg border"
      style={{ borderColor: palette.border.secondary }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Quadro da distribuição de unidades pelos modulockers do condomínio"
        className="block touch-none select-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointer(true)}
        onPointerCancel={finishPointer(false)}
        onPointerLeave={handlePointerLeave}
      />
    </div>
  )
}

export { DistributionBoard }
