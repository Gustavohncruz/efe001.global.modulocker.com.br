import type { CSSProperties, FC, ReactNode } from 'react'
import { useTheme, withAlpha } from '@/theme'
import type { StatTone } from './stat-card'

type ProgressStatus = StatTone

interface ProgressSegment {
  value: number
  color: string
  label?: string
}

interface ProgressBarProps {
  /** Percentual preenchido (0–100). */
  value?: number
  segments?: ProgressSegment[]
  label?: ReactNode
  summary?: ReactNode
  legend?: boolean
  /**
   * Tom do progresso — mesma escala de `StatCard`/`StatusBadge`. Use para a
   * barra refletir o estado do processo sem escolher cor à mão.
   */
  status?: ProgressStatus
  /** Cor da barra; sobrepõe a cor derivada de `status`. */
  color?: string
  /**
   * Segunda fatia, à direita da primeira (0–100) — o que falhou. Uma barra de
   * cor só diz "1%" tanto para o que não começou quanto para o que o destino
   * recusou.
   */
  failedValue?: number
  /** Cor da fatia de falha; usa a cor de erro do tema por padrão. */
  failedColor?: string
  /** Altura da barra em px. */
  height?: number
  /** Use `flat` quando a barra for fina demais para o relevo aparecer. */
  variant?: 'raised' | 'flat'
  /** Ligue enquanto o processo avança: listras em movimento e brilho passante. */
  animated?: boolean
  className?: string
}

const clamp = (value: number, max = 100) => Math.max(0, Math.min(max, value))

/**
 * Barra de progresso reutilizável (0–100%), tematizada, com relevo 3D,
 * transição de avanço e fatia opcional para o que falhou.
 */
const ProgressBar: FC<ProgressBarProps> = ({
  value = 0,
  segments,
  label,
  summary,
  legend = false,
  status = 'primary',
  color,
  failedValue = 0,
  failedColor,
  height = 6,
  variant = 'raised',
  animated = false,
  className = ''
}) => {
  const { theme } = useTheme()
  const pct = clamp(value)
  const failedPct = clamp(failedValue, 100 - pct)
  const raised = variant === 'raised'

  const statusColor: Record<ProgressStatus, string> = {
    default: theme.text.primary,
    primary: theme.decoration.main,
    success: theme.text.success ?? theme.decoration.main,
    warning: theme.text.warning ?? theme.decoration.main,
    error: theme.text.error ?? theme.decoration.main
  }

  const fillColor = color ?? statusColor[status]
  const errorColor = failedColor ?? theme.text.error ?? statusColor.error

  const trackStyle: CSSProperties = {
    height,
    backgroundColor: theme.background.primary,
    borderColor: theme.border.secondary,
    boxShadow: raised ? 'inset 0 1px 2px rgba(0, 0, 0, 0.22)' : undefined
  }

  const sliceStyle = (background: string): CSSProperties => ({
    backgroundColor: background,
    boxShadow: raised
      ? 'inset 0 1px 0 rgba(255, 255, 255, 0.32), 0 1px 2px rgba(0, 0, 0, 0.22)'
      : undefined
  })

  const sliceClass =
    'relative h-full overflow-hidden transition-[width] duration-500 ease-out'

  const slices = segments
    ? segments.reduce<{ width: number; color: string }[]>((acc, segment) => {
        const used = acc.reduce((sum, slice) => sum + slice.width, 0)
        const width = clamp(segment.value, 100 - used)
        return width > 0 ? [...acc, { width, color: segment.color }] : acc
      }, [])
    : null

  const stripes = animated && (
    <>
      <span
        aria-hidden
        className="animate-progress-stripes absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(115deg, rgba(255, 255, 255, 0.22) 0 0.35rem, transparent 0.35rem 0.7rem)',
          backgroundSize: '1rem 100%'
        }}
      />
      <span
        aria-hidden
        className="animate-progress-shine absolute inset-y-0 w-1/3"
        style={{
          backgroundImage: `linear-gradient(90deg, transparent, ${withAlpha(
            theme.white,
            0.5
          )}, transparent)`
        }}
      />
    </>
  )

  const track = (
    <div
      className={`flex w-full overflow-hidden rounded-full border ${
        label || summary || legend ? '' : className
      }`}
      style={trackStyle}
    >
      {slices ? (
        slices.map((slice, index) => (
          <div
            key={index}
            className={sliceClass}
            style={{ ...sliceStyle(slice.color), width: `${slice.width}%` }}
          >
            {index === 0 && stripes}
          </div>
        ))
      ) : (
        <>
          <div
            className={`${sliceClass} ${failedPct > 0 ? '' : 'rounded-full'}`}
            style={{ ...sliceStyle(fillColor), width: `${pct}%` }}
          >
            {stripes}
          </div>
          {failedPct > 0 && (
            <div
              className={sliceClass}
              style={{ ...sliceStyle(errorColor), width: `${failedPct}%` }}
            />
          )}
        </>
      )}
    </div>
  )

  if (!label && !summary && !legend) return track

  const legendItems = (segments ?? []).filter((segment) => segment.label)

  return (
    <div className={`flex w-full flex-col gap-2 ${className}`}>
      {(label || summary) && (
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="truncate" style={{ color: theme.text.opacity }}>
            {label}
          </span>
          <span
            className="shrink-0 font-semibold"
            style={{ color: theme.text.primary }}
          >
            {summary}
          </span>
        </div>
      )}
      {track}
      {legend && legendItems.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs"
          style={{ color: theme.text.opacity }}
        >
          {legendItems.map((segment) => (
            <span key={segment.label} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: segment.color }}
              />
              {segment.label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export { ProgressBar }
export type { ProgressStatus, ProgressSegment }
