import { type FC, useEffect, useRef } from 'react'
import dayjs from 'dayjs'
import { IconChartLine, IconHandFinger } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import type { IDeviceHistory } from '../types'

// Filtros de período — visuais por ora (o histórico carrega tudo).
// const PERIODS = [
//   { id: '24h', label: '24h' },
//   { id: 'week', label: 'Semana' },
//   { id: 'month', label: 'Mês' },
//   { id: 'range', label: 'Período' }
// ] as const

// Dimensões de cada nó da timeline (px). O eixo central fica em CENTER.
const NODE_WIDTH = 46
const NODE_HEIGHT = 176
const CENTER = NODE_HEIGHT / 2
const STEM = 30
const MARKER = 28

interface HistoryNodeProps {
  item: IDeviceHistory
  up: boolean
  active: boolean
  onSelect: (item: IDeviceHistory) => void
}

const HistoryNode: FC<HistoryNodeProps> = ({ item, up, active, onSelect }) => {
  const { theme } = useTheme()

  const accent = active ? theme.decoration.main : theme.text.opacity
  const markerY = up ? CENTER - STEM : CENTER + STEM

  const date = dayjs(item.fetchedAt).format('DD/MM')
  const time = dayjs(item.fetchedAt).format('HH:mm')

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="relative shrink-0 cursor-pointer transition-opacity hover:opacity-80"
      style={{ width: NODE_WIDTH, height: NODE_HEIGHT }}
    >
      {/* Ponto sobre o eixo central */}
      <span
        className="absolute rounded-full"
        style={{
          left: '50%',
          top: CENTER,
          width: 8,
          height: 8,
          transform: 'translate(-50%, -50%)',
          backgroundColor: accent
        }}
      />

      {/* Haste ligando o eixo ao marcador */}
      <span
        className="absolute"
        style={{
          left: '50%',
          top: up ? markerY : CENTER,
          width: 2,
          height: STEM,
          transform: 'translateX(-50%)',
          backgroundColor: accent
        }}
      />

      {/* Marcador (anel) */}
      <span
        className="absolute flex items-center justify-center rounded-full border-2 transition-colors"
        style={{
          left: '50%',
          top: markerY,
          width: MARKER,
          height: MARKER,
          transform: 'translate(-50%, -50%)',
          borderColor: accent,
          backgroundColor: theme.background.secondary
        }}
      >
        <span
          className="rounded-full"
          style={{ width: 10, height: 10, backgroundColor: accent }}
        />
      </span>

      {/* Rótulo (data + hora) — hora sempre mais próxima do eixo */}
      <div
        className="absolute flex flex-col items-center leading-tight"
        style={{
          left: '50%',
          transform: 'translateX(-50%)',
          width: NODE_WIDTH - 8,
          ...(up ? { top: 6 } : { bottom: 6 })
        }}
      >
        {up && (
          <span className="text-[10px]" style={{ color: theme.text.opacity }}>
            {date}
          </span>
        )}
        <span
          className="text-sm font-semibold"
          style={{ color: active ? theme.decoration.main : theme.text.primary }}
        >
          {time}
        </span>
        {!up && (
          <span className="text-[10px]" style={{ color: theme.text.opacity }}>
            {date}
          </span>
        )}
      </div>
    </button>
  )
}

interface StatusHistoryProps {
  items: IDeviceHistory[]
  activeHistoryDate: string | null
  onSelect: (item: IDeviceHistory) => void
}

const StatusHistory: FC<StatusHistoryProps> = ({
  items,
  activeHistoryDate,
  onSelect
}) => {
  const { theme } = useTheme()

  // Converte a rolagem vertical do mouse em horizontal quando o cursor está
  // sobre a timeline. Listener não-passivo para permitir preventDefault e
  // impedir que a página role junto.
  const scrollRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const handleWheel = (event: WheelEvent) => {
      if (event.deltaY === 0 || el.scrollWidth <= el.clientWidth) return
      event.preventDefault()
      el.scrollLeft += event.deltaY
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [items.length])

  if (!items.length) return null

  return (
    <div
      className="flex flex-col gap-4 rounded-xl border p-4"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      {/* Cabeçalho: título + amostras · filtros de período */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <IconChartLine size={22} style={{ color: theme.decoration.main }} />
          <div className="flex flex-col">
            <span
              className="text-base font-semibold"
              style={{ color: theme.text.primary }}
            >
              Histórico de Status
            </span>
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {items.length} amostras
            </span>
          </div>
        </div>

        {/* <div className="flex flex-wrap gap-2">
          {PERIODS.map((period, index) => {
            const selected = index === 0
            return (
              <button
                key={period.id}
                type="button"
                className="cursor-pointer rounded-lg border px-3 py-1 text-xs font-medium transition-colors"
                style={{
                  borderColor: selected
                    ? theme.decoration.main
                    : theme.border.secondary,
                  backgroundColor: selected
                    ? theme.decoration.opacity
                    : 'transparent',
                  color: selected ? theme.decoration.main : theme.text.opacity
                }}
              >
                {period.label}
              </button>
            )
          })}
        </div> */}
        {/* Dica de interação */}
        <div
          className="flex items-center justify-end gap-1.5 text-xs"
          style={{ color: theme.text.opacity }}
        >
          <IconHandFinger size={14} />
          <span>Toque num ponto para detalhar</span>
        </div>
      </div>

      {/* Timeline em ziguezague */}
      <div ref={scrollRef} className="relative overflow-x-auto pb-1">
        <div className="relative flex w-max min-w-full">
          {/* Eixo horizontal contínuo */}
          <span
            className="pointer-events-none absolute"
            style={{
              left: NODE_WIDTH / 2,
              right: NODE_WIDTH / 2,
              top: CENTER,
              height: 2,
              transform: 'translateY(-50%)',
              backgroundColor: theme.border.secondary
            }}
          />

          {items.map((item, index) => (
            <HistoryNode
              key={item.id}
              item={item}
              up={index % 2 === 0}
              active={activeHistoryDate === item.fetchedAt}
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export { StatusHistory }
