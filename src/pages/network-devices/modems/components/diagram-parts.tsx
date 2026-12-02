import type { FC, PointerEvent, ReactNode } from 'react'
import { IconX } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import type {
  IDiagramAnnotation,
  IDiagramLayout,
  IModemModel
} from '../../types'
import { DIAGRAM, KIND_LABELS, KIND_PATHS } from './diagram-tokens'
import {
  PORT_GAP,
  PORT_ROW_BOTTOM,
  PORT_WIDTH,
  childrenAt,
  isSwitch,
  modemPortRow,
  switchPorts,
  wireLabel,
  wirePath,
  wireStart,
  type DiagramNode,
  type DiagramState,
  type Point
} from './diagram-model'

const PORT_HEIGHT = 18

interface PortRowProps {
  layoutWidth: number
  ports: {
    port: string
    label: string
    title?: string
    used: boolean
    wifi?: boolean
    wan?: boolean
    uplink?: boolean
  }[]
  width: number
  dark?: boolean
}

/**
 * @param layoutWidth largura do card, para centralizar a fileira
 * @param ports portas na ordem de desenho
 * @param width largura de cada porta
 * @param dark fileira sobre o card escuro do modem
 */
const PortRow: FC<PortRowProps> = ({ layoutWidth, ports, width, dark }) => {
  const total = ports.length * width + Math.max(ports.length - 1, 0) * PORT_GAP
  const left = (layoutWidth - total) / 2

  return (
    <>
      {ports.map((item, index) => {
        const base = item.wifi ? DIAGRAM.wifi : DIAGRAM.ethernet

        return (
          <span
            key={item.port}
            data-port={item.port}
            title={item.title ?? item.label}
            className="absolute flex items-center justify-center rounded font-mono text-[10px] font-semibold"
            style={{
              left: left + index * (width + PORT_GAP),
              bottom: PORT_ROW_BOTTOM,
              width,
              height: PORT_HEIGHT,
              border: `1.5px ${item.wan ? 'dashed' : 'solid'} ${dark ? (item.wifi ? DIAGRAM.wifi : '#6b778c') : item.uplink || item.used ? base : '#c5cfdc'}`,
              backgroundColor: item.used ? base : 'transparent',
              color: item.used ? '#fff' : dark ? '#c4ccda' : item.uplink ? base : '#7a879c',
              opacity: item.wan ? 0.7 : 1,
              cursor: 'inherit'
            }}
          >
            {item.uplink ? '↑' : item.label}
          </span>
        )
      })}
    </>
  )
}

interface DiagramModemCardProps {
  state: DiagramState
  model?: IModemModel
  serialNumber: string | null
  online: boolean
  selected?: boolean
  onPointerDown?: (event: PointerEvent<HTMLDivElement>) => void
  resizable?: boolean
}

/**
 * @param state o diagrama, para posição do modem e ocupação das portas
 * @param model modelo do modem, que decide as portas
 * @param serialNumber série do modem
 * @param online presença do modem
 * @param selected destaque de seleção
 * @param onPointerDown início de arraste no editor
 * @param resizable mostra a alça de redimensionar
 */
export const DiagramModemCard: FC<DiagramModemCardProps> = ({
  state,
  model,
  serialNumber,
  online,
  selected,
  onPointerDown,
  resizable
}) => {
  const { theme } = useTheme()
  const layout = state.modem

  const ports = modemPortRow(model).map((port) => {
    const info = model?.ports.find((item) => item.port === port)
    const used = childrenAt(state, 'modem', port).length

    return {
      port,
      label:
        port === 'WAN' ? '4G' : info?.link === 'wifi' ? 'Wi-Fi' : port,
      title:
        port === 'WAN'
          ? 'WAN móvel'
          : `${info?.label ?? port}${used ? ` · ${used} ligado(s)` : ' · livre'}`,
      used: used > 0,
      wifi: info?.link === 'wifi',
      wan: port === 'WAN'
    }
  })

  return (
    <div
      data-ref="modem"
      onPointerDown={onPointerDown}
      className="absolute rounded-2xl px-3 pt-4 text-center select-none"
      style={{
        left: layout.x,
        top: layout.y,
        width: layout.w,
        height: layout.h,
        backgroundColor: DIAGRAM.modemSurface,
        boxShadow: selected
          ? `0 0 0 3px ${theme.decoration.opacity}, 0 10px 24px rgba(40, 52, 75, .22)`
          : '0 10px 24px rgba(40, 52, 75, .22)'
      }}
    >
      <div className="absolute right-3 top-3 flex gap-1">
        <span
          className="h-[5px] w-[5px] rounded-full"
          style={{ backgroundColor: online ? DIAGRAM.online : DIAGRAM.offline }}
        />
        <span
          className="h-[5px] w-[5px] rounded-full"
          style={{ backgroundColor: theme.decoration.main }}
        />
      </div>

      <div
        className="mx-auto mb-1.5 flex h-11 w-11 items-center justify-center rounded-xl"
        style={{ backgroundColor: 'rgba(239, 125, 34, .16)' }}
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffab5e"
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          <rect x="3" y="13" width="18" height="7" rx="2" />
          <circle cx="7" cy="16.5" r="1" fill="#ffab5e" stroke="none" />
          <circle cx="10.5" cy="16.5" r="1" fill="#ffab5e" stroke="none" />
          <line x1="9" y1="13" x2="12" y2="6" />
          <line x1="15" y1="13" x2="12" y2="6" />
          <line x1="12" y1="6" x2="12" y2="4" />
        </svg>
      </div>

      <div className="text-[13.5px] font-semibold text-white">Modem 4G</div>

      <div className="mt-0.5 truncate font-mono text-[10.5px] text-[#9aa6ba]">
        {[model?.model, serialNumber].filter(Boolean).join(' · ') ||
          'gateway da rede'}
      </div>

      <PortRow layoutWidth={layout.w} ports={ports} width={PORT_WIDTH.modem} dark />

      {resizable ? <ResizeHandle /> : null}
    </div>
  )
}

const ResizeHandle: FC = () => {
  const { theme } = useTheme()

  return (
    <span
      data-resize
      className="absolute -bottom-1.5 -right-1.5 h-3 w-3 cursor-nwse-resize rounded-sm border-2"
      style={{
        borderColor: theme.decoration.main,
        backgroundColor: theme.background.secondary
      }}
    />
  )
}

interface DiagramNodeCardProps {
  state: DiagramState
  node: DiagramNode
  selected?: boolean
  loose?: boolean
  onPointerDown?: (event: PointerEvent<HTMLDivElement>) => void
  resizable?: boolean
}

/**
 * @param state o diagrama, para a ocupação das portas do switch
 * @param node o equipamento
 * @param selected destaque de seleção
 * @param loose equipamento sem ligação, marcado em vermelho
 * @param onPointerDown clique ou início de arraste
 * @param resizable mostra a alça de redimensionar
 */
export const DiagramNodeCard: FC<DiagramNodeCardProps> = ({
  state,
  node,
  selected,
  loose,
  onPointerDown,
  resizable
}) => {
  const { theme } = useTheme()

  const color = node.link === 'wifi' ? DIAGRAM.wifi : DIAGRAM.ethernet

  const ports = isSwitch(node)
    ? switchPorts(node).map((port) => {
        const uplink = !!node.parent && Number(port) === node.uplinkPort

        return {
          port,
          label: port,
          uplink,
          used: !uplink && childrenAt(state, node.ref, port).length > 0
        }
      })
    : []

  return (
    <div
      data-ref={node.ref}
      onPointerDown={onPointerDown}
      className="absolute flex flex-col items-center rounded-2xl border px-3 pt-3 text-center select-none"
      style={{
        left: node.layout.x,
        top: node.layout.y,
        width: node.layout.w,
        height: node.layout.h,
        backgroundColor: theme.background.primary,
        borderColor: selected ? theme.decoration.main : theme.border.secondary,
        boxShadow: selected
          ? `0 0 0 3px ${theme.decoration.opacity}`
          : '0 6px 16px rgba(30, 42, 66, .08)'
      }}
    >
      <span
        className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2"
        title={loose ? 'Sem ligação' : 'Ligado'}
        style={{
          borderColor: loose ? DIAGRAM.offline : theme.background.secondary,
          backgroundColor: loose ? theme.background.secondary : color
        }}
      />

      <div
        className="mb-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: `${color}1f` }}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={KIND_PATHS[node.kind]} />
        </svg>
      </div>

      <div className="line-clamp-2 text-[12.5px] font-semibold leading-tight">
        {node.name}
      </div>

      <span
        className="mt-1.5 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
        style={{ backgroundColor: `${color}1f`, color }}
      >
        {isSwitch(node)
          ? `Switch ${node.portCount ?? ''} portas`
          : KIND_LABELS[node.kind]}
      </span>

      {ports.length ? (
        <PortRow
          layoutWidth={node.layout.w}
          ports={ports}
          width={PORT_WIDTH.switch}
        />
      ) : null}

      {resizable ? <ResizeHandle /> : null}
    </div>
  )
}

interface DiagramWiresProps {
  state: DiagramState
  model?: IModemModel
  width: number
  height: number
  highlight?: string
  selectedWire?: string
  ghost?: { from: Point; to: Point } | null
  onWirePointerDown?: (ref: string, event: PointerEvent<SVGPathElement>) => void
}

/**
 * @param state o diagrama
 * @param model modelo do modem, para achar a porta de saída
 * @param width largura do palco
 * @param height altura do palco
 * @param highlight equipamento selecionado, cujo fio engrossa
 * @param selectedWire fio selecionado no editor
 * @param ghost fio provisório enquanto se arrasta uma ligação
 * @param onWirePointerDown clique no fio; sem ele o fio não recebe clique
 */
export const DiagramWires: FC<DiagramWiresProps> = ({
  state,
  model,
  width,
  height,
  highlight,
  selectedWire,
  ghost,
  onWirePointerDown
}) => {
  const { theme } = useTheme()

  return (
    <svg
      className="pointer-events-none absolute inset-0"
      width={width}
      height={height}
    >
      {state.nodes.map((node) => {
        const from = wireStart(state, node, model)
        if (!from) return null

        const to = { x: node.layout.x + node.layout.w / 2, y: node.layout.y }
        const d = wirePath(from, to)
        const isWifi = node.link === 'wifi'
        const chosen = selectedWire === node.ref

        return (
          <g key={node.ref}>
            {onWirePointerDown ? (
              <path
                d={d}
                fill="none"
                stroke="transparent"
                strokeWidth={14}
                className="pointer-events-auto cursor-pointer"
                onPointerDown={(event) => onWirePointerDown(node.ref, event)}
              />
            ) : null}
            <path
              d={d}
              fill="none"
              stroke={
                chosen
                  ? theme.decoration.main
                  : isWifi
                    ? DIAGRAM.wifi
                    : DIAGRAM.ethernet
              }
              strokeWidth={chosen || highlight === node.ref ? 3 : 2.2}
              strokeDasharray={isWifi ? '4 5' : undefined}
              strokeLinecap="round"
            />
          </g>
        )
      })}

      {ghost ? (
        <path
          d={`M ${ghost.from.x} ${ghost.from.y} L ${ghost.to.x} ${ghost.to.y}`}
          fill="none"
          stroke={theme.decoration.main}
          strokeWidth={2}
          strokeDasharray="5 4"
        />
      ) : null}
    </svg>
  )
}

interface DiagramWireLabelsProps {
  state: DiagramState
  model?: IModemModel
}

/**
 * @param state o diagrama
 * @param model modelo do modem, para nomear a porta
 */
export const DiagramWireLabels: FC<DiagramWireLabelsProps> = ({
  state,
  model
}) => {
  const { theme } = useTheme()

  return (
    <>
      {state.nodes.map((node) => {
        const from = wireStart(state, node, model)
        if (!from) return null

        const color = node.link === 'wifi' ? DIAGRAM.wifi : DIAGRAM.ethernet

        return (
          <div
            key={node.ref}
            className="pointer-events-none absolute whitespace-nowrap rounded-full border px-2 py-0.5 text-[10.5px] font-semibold"
            style={{
              left: (from.x + node.layout.x + node.layout.w / 2) / 2,
              top: (from.y + node.layout.y) / 2,
              transform: 'translate(-50%, -50%)',
              backgroundColor: theme.background.primary,
              borderColor: color,
              color
            }}
          >
            {wireLabel(node, model)}
          </div>
        )
      })}
    </>
  )
}

interface DiagramAnnotationsProps {
  annotations: IDiagramAnnotation[]
  width: number
  height: number
  selectedId?: string
  editingTextId?: string
  onAnnotationPointerDown?: (
    id: string,
    event: PointerEvent<Element>,
    handle?: 1 | 2
  ) => void
  onTextDoubleClick?: (id: string) => void
  onTextCommit?: (id: string, text: string) => void
  draftLine?: { x1: number; y1: number; x2: number; y2: number } | null
}

/**
 * @param annotations textos e linhas do diagrama
 * @param width largura do palco
 * @param height altura do palco
 * @param selectedId anotação selecionada, com as alças da linha
 * @param editingTextId texto em edição no próprio palco
 * @param onAnnotationPointerDown clique numa anotação ou numa alça; sem ele nada recebe clique
 * @param onTextDoubleClick duplo clique para editar o texto
 * @param onTextCommit fim da edição do texto
 * @param draftLine linha provisória enquanto se arrasta
 */
export const DiagramAnnotations: FC<DiagramAnnotationsProps> = ({
  annotations,
  width,
  height,
  selectedId,
  editingTextId,
  onAnnotationPointerDown,
  onTextDoubleClick,
  onTextCommit,
  draftLine
}) => {
  const { theme } = useTheme()
  const interactive = !!onAnnotationPointerDown

  return (
    <>
      <svg
        className="pointer-events-none absolute inset-0"
        width={width}
        height={height}
      >
        <defs>
          {annotations
            .filter((item) => item.type === 'line' && item.arrow)
            .map((item) => (
              <marker
                key={item.id}
                id={`arrow-${item.id}`}
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M0 0L10 5L0 10z" fill={item.color} />
              </marker>
            ))}
        </defs>

        {annotations.map((item) =>
          item.type === 'line' ? (
            <g key={item.id}>
              {interactive ? (
                <line
                  x1={item.x1}
                  y1={item.y1}
                  x2={item.x2}
                  y2={item.y2}
                  stroke="transparent"
                  strokeWidth={14}
                  className="pointer-events-auto cursor-pointer"
                  onPointerDown={(event) =>
                    onAnnotationPointerDown!(item.id, event)
                  }
                />
              ) : null}
              <line
                x1={item.x1}
                y1={item.y1}
                x2={item.x2}
                y2={item.y2}
                stroke={item.color}
                strokeWidth={item.width}
                strokeDasharray={item.dash ? '7 6' : undefined}
                strokeLinecap="round"
                markerEnd={item.arrow ? `url(#arrow-${item.id})` : undefined}
              />
              {interactive && selectedId === item.id
                ? ([1, 2] as const).map((handle) => (
                    <circle
                      key={handle}
                      cx={handle === 1 ? item.x1 : item.x2}
                      cy={handle === 1 ? item.y1 : item.y2}
                      r={6}
                      fill="#fff"
                      stroke={theme.decoration.main}
                      strokeWidth={2}
                      className="pointer-events-auto cursor-grab"
                      onPointerDown={(event) =>
                        onAnnotationPointerDown!(item.id, event, handle)
                      }
                    />
                  ))
                : null}
            </g>
          ) : null
        )}

        {draftLine ? (
          <line
            {...draftLine}
            stroke={theme.decoration.main}
            strokeWidth={2}
            strokeDasharray="5 4"
          />
        ) : null}
      </svg>

      {annotations.map((item) =>
        item.type === 'text' ? (
          <div
            key={item.id}
            className="absolute whitespace-pre rounded border px-1 py-0.5 leading-tight"
            contentEditable={editingTextId === item.id}
            suppressContentEditableWarning
            spellCheck={false}
            ref={(element) => {
              if (element && editingTextId === item.id && document.activeElement !== element) {
                element.focus()
                const range = document.createRange()
                range.selectNodeContents(element)
                window.getSelection()?.removeAllRanges()
                window.getSelection()?.addRange(range)
              }
            }}
            onPointerDown={
              interactive && editingTextId !== item.id
                ? (event) => onAnnotationPointerDown!(item.id, event)
                : undefined
            }
            onDoubleClick={() => onTextDoubleClick?.(item.id)}
            onBlur={(event) =>
              editingTextId === item.id &&
              onTextCommit?.(item.id, event.currentTarget.textContent ?? '')
            }
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === 'Escape') {
                event.preventDefault()
                event.currentTarget.blur()
              }
            }}
            style={{
              left: item.x,
              top: item.y,
              fontSize: item.size,
              color: item.color,
              fontWeight: item.bold ? 700 : 400,
              cursor: interactive ? (editingTextId === item.id ? 'text' : 'move') : 'default',
              borderColor:
                selectedId === item.id || editingTextId === item.id
                  ? theme.decoration.main
                  : 'transparent',
              borderStyle: editingTextId === item.id ? 'solid' : 'dashed',
              backgroundColor:
                editingTextId === item.id ? theme.background.primary : 'transparent',
              outline: 'none',
              userSelect: editingTextId === item.id ? 'text' : 'none'
            }}
          >
            {item.text}
          </div>
        ) : null
      )}
    </>
  )
}

interface DiagramBalloonProps {
  anchor: IDiagramLayout
  stageWidth: number
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}

const BALLOON_WIDTH = 260

/**
 * @param anchor caixa do elemento ao lado do qual o balão abre
 * @param stageWidth largura do palco, para abrir à esquerda quando falta espaço
 * @param title título do balão
 * @param onClose fecha o balão
 * @param footer ações do balão
 */
export const DiagramBalloon: FC<DiagramBalloonProps> = ({
  anchor,
  stageWidth,
  title,
  onClose,
  children,
  footer
}) => {
  const { theme } = useTheme()

  const right = anchor.x + anchor.w + 16 + BALLOON_WIDTH < stageWidth

  return (
    <div
      data-balloon
      className="absolute z-10 rounded-xl border"
      onPointerDown={(event) => event.stopPropagation()}
      style={{
        left: right ? anchor.x + anchor.w + 16 : anchor.x - 16 - BALLOON_WIDTH,
        top: Math.max(4, anchor.y - 6),
        width: BALLOON_WIDTH,
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary,
        boxShadow: '0 8px 22px rgba(30, 42, 66, .16)'
      }}
    >
      <div
        className="flex items-center justify-between rounded-t-xl border-b px-3.5 py-2"
        style={{
          borderColor: theme.border.secondary,
          backgroundColor: theme.background.secondary
        }}
      >
        <span
          className="truncate text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: theme.text.opacity }}
        >
          {title}
        </span>
        <button
          type="button"
          aria-label="Fechar"
          onClick={onClose}
          style={{ color: theme.text.opacity }}
        >
          <IconX size={14} />
        </button>
      </div>

      <div className="flex flex-col gap-2 px-3.5 py-2">
        {children}
      </div>

      {footer ? (
        <div
          className="flex border-t"
          style={{ borderColor: theme.border.secondary }}
        >
          {footer}
        </div>
      ) : null}
    </div>
  )
}

interface BalloonFieldProps {
  label: string
  value?: string | null
}

export const BalloonField: FC<BalloonFieldProps> = ({ label, value }) => {
  const { theme } = useTheme()

  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[10.5px]" style={{ color: theme.text.opacity }}>
        {label}
      </span>
      <span className="truncate font-mono text-[11.5px]">{value || '—'}</span>
    </div>
  )
}

interface BalloonActionProps {
  label: string
  icon: ReactNode
  color: string
  onClick: () => void
}

/**
 * @param color cor do texto da ação
 */
export const BalloonAction: FC<BalloonActionProps> = ({
  label,
  icon,
  color,
  onClick
}) => {
  const { theme } = useTheme()

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-1 items-center justify-center gap-1.5 py-2 text-[11.5px] font-semibold [&+&]:border-l"
      style={{ color, borderColor: theme.border.secondary }}
    >
      {icon}
      {label}
    </button>
  )
}
