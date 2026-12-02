import type { CSSProperties, FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { EmptyState } from '@/components/common'
import { useTheme, withAlpha, type Theme } from '@/theme'
import type { CellTone, CellView, MatrixView } from '../helpers'

const MONO = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }

const cellColors = (theme: Theme, tone: CellTone) => {
  const error = theme.text.error ?? theme.text.primary
  const warning = theme.text.warning ?? theme.text.primary
  switch (tone) {
    case 'bad':
    case 'unbound':
      return {
        border: withAlpha(error, 0.5),
        background: withAlpha(error, 0.08),
        value: tone === 'bad' ? error : theme.text.primary,
        sub: error
      }
    case 'soft':
      return {
        border: withAlpha(warning, 0.5),
        background: withAlpha(warning, 0.08),
        value: warning,
        sub: warning
      }
    case 'empty':
      return {
        border: theme.border.secondary,
        background: 'transparent',
        value: theme.text.opacity,
        sub: theme.text.opacity
      }
    default:
      return {
        border: theme.border.secondary,
        background: theme.background.primary,
        value: theme.text.primary,
        sub: theme.text.opacity
      }
  }
}

const MatrixCell: FC<{ cell: CellView }> = ({ cell }) => {
  const { theme } = useTheme()
  const navigate = useNavigate()
  const colors = cellColors(theme, cell.tone)

  return (
    <div
      title={cell.title}
      role={cell.href ? 'button' : undefined}
      onClick={cell.href ? () => navigate(cell.href as string) : undefined}
      className={`flex min-w-0 flex-col gap-px rounded-lg border px-2 py-1 text-left ${cell.href ? 'cursor-pointer' : ''}`}
      style={{ borderColor: colors.border, backgroundColor: colors.background }}
    >
      <span className="flex items-center gap-1.5">
        <span
          className="text-[13px] font-extrabold"
          style={{ ...MONO, color: colors.value }}
        >
          {cell.value}
        </span>
        {cell.paused && (
          <span
            className="rounded-lg border px-1 text-[9px] font-extrabold tracking-wide"
            style={{
              borderColor: withAlpha(theme.text.warning, 0.5),
              color: theme.text.warning
            }}
          >
            PAUSADO
          </span>
        )}
      </span>
      <span
        className="truncate text-[10px] whitespace-nowrap"
        style={{ color: colors.sub }}
      >
        {cell.sub}
      </span>
    </div>
  )
}

/** Domínio × grupo: prontas e, embaixo, sem ack, consumidores ou parking. */
const MatrixPanel: FC<{ matrix: MatrixView }> = ({ matrix }) => {
  const { theme } = useTheme()
  const grid: CSSProperties = {
    gridTemplateColumns: `minmax(160px, 1fr) repeat(${matrix.groups.length}, minmax(120px, 1fr))`
  }

  if (!matrix.lines.length)
    return <EmptyState message="Nenhuma fila de grupo no broker." />

  return (
    <div className="overflow-x-auto">
      <div className="grid items-center gap-1.5" style={grid}>
        <span
          className="text-[11px] font-medium tracking-wide uppercase"
          style={{ color: theme.text.opacity }}
        >
          Domínio
        </span>
        {matrix.groups.map((group) => (
          <span
            key={group}
            className="truncate text-[11px] font-semibold"
            style={{ ...MONO, color: theme.text.opacity }}
          >
            {group}
          </span>
        ))}
        {matrix.lines.map((line) => [
          <span
            key={`${line.domain}-nome`}
            className="flex min-w-0 flex-wrap items-center gap-1.5"
          >
            <span className="text-xs font-extrabold" style={MONO}>
              {line.domain}
            </span>
            {line.note && (
              <span
                className="text-[10px] font-semibold whitespace-nowrap"
                style={{ color: theme.text.error }}
              >
                {line.note}
              </span>
            )}
          </span>,
          ...line.cells.map((cell) => <MatrixCell key={cell.key} cell={cell} />)
        ])}
      </div>
    </div>
  )
}

export { MatrixPanel }
