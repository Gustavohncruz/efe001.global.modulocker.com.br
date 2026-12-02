import type { FC, ReactNode } from 'react'
import { useTheme } from '@/theme'
import { SkeletonBlock } from './skeleton-block'

interface FieldCardProps {
  label: string
  value: ReactNode
  loading?: boolean
}

/** Campo rotulado em cartão — unidade das telas de detalhe. */
const FieldCard: FC<FieldCardProps> = ({ label, value, loading }) => {
  const { theme } = useTheme()

  return (
    <div
      className="h-full rounded-xl border p-3"
      style={{
        borderColor: theme.border.secondary,
        backgroundColor: theme.background.primary
      }}
    >
      <div
        className="text-xs font-semibold tracking-wide uppercase"
        style={{ color: theme.text.opacity }}
      >
        {label}
      </div>
      {loading ? (
        <SkeletonBlock className="mt-2 h-3.5 w-24 animate-pulse" />
      ) : (
        <div className="mt-1 text-sm break-words">{value}</div>
      )}
    </div>
  )
}

export { FieldCard }
