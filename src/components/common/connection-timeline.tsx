import { useMemo, useState, type FC } from 'react'
import dayjs from 'dayjs'
import { IconArrowLeft, IconBulb } from '@tabler/icons-react'
import { IconTextButton } from '@/components/common'
import { useTheme } from '@/theme'

interface ConnectionTimelineProps {
  list: {
    date: string
    isConnected: boolean
  }[]
}

interface Segment {
  isConnected: boolean
  start: string
  end: string
  durationMs: number
  widthPercent: number
}

const formatDuration = (ms: number) => {
  const totalMinutes = Math.floor(ms / 60000)
  const days = Math.floor(totalMinutes / 1440)
  const hours = Math.floor((totalMinutes % 1440) / 60)
  const minutes = totalMinutes % 60
  const parts: string[] = []
  if (days > 0) parts.push(`${days}d`)
  if (hours > 0) parts.push(`${hours}h`)
  if (minutes > 0 || parts.length === 0) parts.push(`${minutes}m`)
  return parts.join(' ')
}

const ConnectionTimeline: FC<ConnectionTimelineProps> = ({ list }) => {
  const { theme } = useTheme()
  const [zoomedSegment, setZoomedSegment] = useState<Segment | null>(null)

  const { segments, totalMs, onlineMs, offlineMs, totalChanges } =
    useMemo(() => {
      if (list.length < 2) {
        return {
          segments: [],
          totalMs: 0,
          onlineMs: 0,
          offlineMs: 0,
          totalChanges: 0,
        }
      }

      const sorted = [...list].sort(
        (a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf(),
      )
      const totalMs =
        dayjs(sorted[sorted.length - 1].date).valueOf() -
        dayjs(sorted[0].date).valueOf()

      const segs: Segment[] = []
      let onlineMs = 0
      let offlineMs = 0

      for (let i = 0; i < sorted.length - 1; i++) {
        const start = sorted[i].date
        const end = sorted[i + 1].date
        const durationMs = dayjs(end).valueOf() - dayjs(start).valueOf()
        const widthPercent = totalMs > 0 ? (durationMs / totalMs) * 100 : 0

        if (sorted[i].isConnected) {
          onlineMs += durationMs
        } else {
          offlineMs += durationMs
        }

        segs.push({
          isConnected: sorted[i].isConnected,
          start,
          end,
          durationMs,
          widthPercent,
        })
      }

      return {
        segments: segs,
        totalMs,
        onlineMs,
        offlineMs,
        totalChanges: list.length,
      }
    }, [list])

  const onlinePercent =
    totalMs > 0 ? ((onlineMs / totalMs) * 100).toFixed(1) : '0'
  const offlinePercent =
    totalMs > 0 ? ((offlineMs / totalMs) * 100).toFixed(1) : '0'

  const displaySegments = useMemo(
    () => (zoomedSegment ? [zoomedSegment] : segments),
    [zoomedSegment, segments],
  )

  const visibleLabels = useMemo(() => {
    if (displaySegments.length === 0) return []
    const allLabels: { date: string; position: number }[] = []
    let accumulated = 0
    for (const seg of displaySegments) {
      allLabels.push({ date: seg.start, position: accumulated })
      accumulated += seg.widthPercent
    }
    allLabels.push({
      date: displaySegments[displaySegments.length - 1].end,
      position: accumulated,
    })

    const MAX_LABELS = 30
    const minGap = Math.max(100 / MAX_LABELS, 3)
    const filtered: typeof allLabels = [allLabels[0]]
    for (let i = 1; i < allLabels.length; i++) {
      const prev = filtered[filtered.length - 1]
      if (allLabels[i].position - prev.position >= minGap) {
        filtered.push(allLabels[i])
      }
    }
    return filtered
  }, [displaySegments])

  if (segments.length === 0) {
    return (
      <div className="p-4 text-center" style={{ color: theme.text.opacity }}>
        Sem dados de conexão disponíveis
      </div>
    )
  }

  return (
    <div className="w-full space-y-4 mb-5">
      {/* Tip */}
      <div
        className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm"
        style={{
          backgroundColor: theme.background.secondary,
          color: theme.text.opacity,
        }}
      >
        <IconBulb size={18} />
        <span>
          Clique em qualquer segmento da timeline para ampliar e ver detalhes
        </span>
      </div>

      {/* Timeline bar */}
      <div>
        <div className="flex h-8 w-full overflow-hidden rounded">
          {displaySegments.map((seg, i) => (
            <div
              key={i}
              className="h-full cursor-pointer transition-opacity hover:opacity-80"
              style={{
                width: `${zoomedSegment ? 100 / displaySegments.length : seg.widthPercent}%`,
                backgroundColor: seg.isConnected
                  ? (theme.text.success ?? '#27CE88')
                  : (theme.text.error ?? '#FB2C36'),
                minWidth: seg.widthPercent > 0.3 ? undefined : '2px',
              }}
              title={`${seg.isConnected ? 'Conectado' : 'Desconectado'}: ${dayjs(seg.start).format('DD/MM HH:mm')} - ${dayjs(seg.end).format('DD/MM HH:mm')} (${formatDuration(seg.durationMs)})`}
              onClick={() => {
                if (zoomedSegment) {
                  setZoomedSegment(null)
                } else {
                  setZoomedSegment(seg)
                }
              }}
            />
          ))}
        </div>

        {/* Date labels */}
        <div className="relative mt-1 h-12">
          {visibleLabels.map((label, i) => (
            <span
              key={i}
              className="absolute origin-top-left -rotate-45 whitespace-nowrap text-[10px]"
              style={{
                left: `clamp(0%, ${label.position}%, 93%)`,
                top: '33px',
                color: theme.text.opacity,
              }}
            >
              {dayjs(label.date).format('DD/MM, HH:mm')}
            </span>
          ))}
        </div>
      </div>

      {/* Zoom back button */}
      {zoomedSegment && (
        <IconTextButton
          icon={<IconArrowLeft size={16} />}
          label="Voltar à visão completa"
          style={{ color: theme.text.primary }}
          onClick={() => setZoomedSegment(null)}
        />
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div
          className="rounded-xl border border-l-4 border-solid p-4 text-center"
          style={{
            backgroundColor: theme.background.secondary,
            borderColor: theme.border.secondary,
            borderLeftColor: theme.text.success,
          }}
        >
          <p className="text-sm" style={{ color: theme.text.opacity }}>
            Tempo Online Total
          </p>
          <p
            className="text-2xl font-bold"
            style={{ color: theme.text.success }}
          >
            {formatDuration(onlineMs)}
          </p>
          <p className="text-sm" style={{ color: theme.text.opacity }}>
            {onlinePercent}%
          </p>
        </div>

        <div
          className="rounded-xl border border-l-4 border-solid p-4 text-center"
          style={{
            backgroundColor: theme.background.secondary,
            borderColor: theme.border.secondary,
            borderLeftColor: theme.text.error,
          }}
        >
          <p className="text-sm" style={{ color: theme.text.opacity }}>
            Tempo Offline Total
          </p>
          <p className="text-2xl font-bold" style={{ color: theme.text.error }}>
            {formatDuration(offlineMs)}
          </p>
          <p className="text-sm" style={{ color: theme.text.opacity }}>
            {offlinePercent}%
          </p>
        </div>

        <div
          className="rounded-xl border border-l-4 border-solid p-4 text-center"
          style={{
            backgroundColor: theme.background.secondary,
            borderColor: theme.border.secondary,
            borderLeftColor: theme.decoration.main,
          }}
        >
          <p className="text-sm" style={{ color: theme.text.opacity }}>
            Total de Mudanças
          </p>
          <p
            className="text-2xl font-bold"
            style={{ color: theme.text.primary }}
          >
            {totalChanges}
          </p>
          <p className="text-sm" style={{ color: theme.text.opacity }}>
            eventos registrados
          </p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6">
        <div className="flex items-center gap-2">
          <div
            className="h-4 w-4 rounded"
            style={{ backgroundColor: theme.text.success }}
          />
          <span className="text-sm" style={{ color: theme.text.primary }}>
            Conectado
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="h-4 w-4 rounded"
            style={{ backgroundColor: theme.text.error }}
          />
          <span className="text-sm" style={{ color: theme.text.primary }}>
            Desconectado
          </span>
        </div>
      </div>
    </div>
  )
}

export { ConnectionTimeline }
