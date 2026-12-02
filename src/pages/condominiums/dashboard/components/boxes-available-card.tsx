import type { FC, ReactNode } from 'react'
import { IconCircleFilled } from '@tabler/icons-react'
import { ProgressBar, type ProgressStatus } from '@/components/common'
import { useTheme, withAlpha } from '@/theme'

interface BoxSizeAvailability {
  label: string
  total: number
  available: number
}

type SizeCardProps = BoxSizeAvailability

const SizeCard: FC<SizeCardProps> = ({ label, total, available }) => {
  const { theme } = useTheme()

  const isEmpty = total === 0
  const availablePct = isEmpty ? 0 : Math.round((available / total) * 100)
  const occupancyPct = isEmpty
    ? 0
    : Math.round(((total - available) / total) * 100)

  const status: ProgressStatus = isEmpty
    ? 'default'
    : availablePct >= 75
      ? 'success'
      : availablePct >= 35
        ? 'warning'
        : 'error'

  const color = isEmpty
    ? (theme.text.opacity ?? theme.border.secondary)
    : availablePct >= 75
      ? (theme.text.success ?? theme.decoration.main)
      : availablePct >= 35
        ? (theme.text.warning ?? theme.decoration.main)
        : (theme.text.error ?? theme.decoration.main)

  return (
    <div
      className="flex min-w-[130px] flex-1 flex-col gap-2 rounded-lg border p-3"
      style={{
        borderColor: theme.border.secondary,
        opacity: isEmpty ? 0.5 : 1
      }}
    >
      <div className="flex items-center justify-between">
        <span
          className="flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold"
          style={{
            backgroundColor: withAlpha(color, 0.125),
            borderColor: color,
            color
          }}
        >
          {label}
        </span>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {isEmpty ? '—' : `${occupancyPct}%`}
        </span>
      </div>

      <div>
        <span
          className="text-2xl font-semibold"
          style={{ color: theme.text.primary }}
        >
          {available}
        </span>
        <span className="text-sm" style={{ color: theme.text.opacity }}>
          {' '}
          de {total}
        </span>
      </div>

      <span
        className="text-xs"
        style={{
          color: isEmpty
            ? theme.text.opacity
            : (theme.text.success ?? theme.decoration.main)
        }}
      >
        {isEmpty ? 'Sem boxes desse tamanho' : 'Disponíveis'}
      </span>

      <ProgressBar value={availablePct} status={status} height={7} />
    </div>
  )
}

interface BoxesAvailableCardProps {
  sizes: BoxSizeAvailability[]
  subtitle?: ReactNode
}

/** Disponibilidade de boxes do modulocker por tamanho. */
const BoxesAvailableCard: FC<BoxesAvailableCardProps> = ({
  sizes,
  subtitle = 'Disponibilidade por tamanho'
}) => {
  const { theme } = useTheme()

  const totalBoxes = sizes.reduce((acc, size) => acc + size.total, 0)
  const totalAvailable = sizes.reduce((acc, size) => acc + size.available, 0)
  const totalOccupied = totalBoxes - totalAvailable
  const occupancyPct =
    totalBoxes > 0 ? Math.round((totalOccupied / totalBoxes) * 100) : 0

  return (
    <div
      className="flex flex-col gap-4 rounded-xl border p-4"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col">
          <span
            className="text-base font-semibold"
            style={{ color: theme.text.primary }}
          >
            Boxes do Modulocker
          </span>
          <span className="text-xs" style={{ color: theme.text.primary }}>
            {subtitle}
          </span>
        </div>
        <div className="flex flex-col items-end">
          <span
            className="text-[10px] font-semibold uppercase"
            style={{ color: theme.text.opacity }}
          >
            Ocupação
          </span>
          <span
            className="text-2xl font-semibold"
            style={{ color: theme.text.primary }}
          >
            {occupancyPct}%
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {sizes.map((size) => (
          <SizeCard key={size.label} {...size} />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="flex items-center gap-1.5 text-xs"
          style={{ color: theme.text.opacity }}
        >
          <IconCircleFilled size={8} style={{ color: theme.text.warning }} />
          <span>
            <strong>{totalOccupied}</strong> ocupados de{' '}
            <strong>{totalBoxes}</strong> boxes
          </span>
        </span>
        <span
          className="text-xs"
          style={{ color: theme.text.success ?? theme.decoration.main }}
        >
          {totalAvailable} disponíveis
        </span>
      </div>
    </div>
  )
}

export { BoxesAvailableCard }
export type { BoxSizeAvailability }
