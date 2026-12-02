import type { FC, ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'
import { Checkbox } from '@/components/form'
import { useTheme, withAlpha } from '@/theme'

interface EntityCardProps {
  title: ReactNode
  icon?: ReactNode
  iconShape?: 'square' | 'circle'
  subtitle?: ReactNode
  /** Canto direito do cabeçalho: menu de ações, status ou os dois. */
  headerAction?: ReactNode
  /** Presente, o cabeçalho ganha a caixa de seleção do card. */
  onSelect?: () => void
  selected?: boolean
  /** Fixado no rodapé do card, com um separador acima. */
  footer?: ReactNode
  /** Faixa de borda a borda acima do cabeçalho: foto ou preview do registro. */
  media?: ReactNode
  children?: ReactNode
  className?: string
}

interface EntityCardRowProps {
  label: ReactNode
  value: ReactNode
  icon?: ReactNode
  className?: string
}

interface EntityCardDividerProps {
  className?: string
}

interface EntityCardPanelRow {
  label: ReactNode
  value: ReactNode
  color?: string
}

interface EntityCardPanelProps {
  title: ReactNode
  icon?: ReactNode
  rows: EntityCardPanelRow[]
  className?: string
}

const EntityCardDivider: FC<EntityCardDividerProps> = ({ className }) => {
  const { theme } = useTheme()
  return (
    <hr
      className={twMerge('my-3', className)}
      style={{ borderColor: theme.border.secondary, opacity: 0.5 }}
    />
  )
}

const EntityCardRow: FC<EntityCardRowProps> = ({
  label,
  value,
  icon,
  className
}) => {
  const { theme } = useTheme()
  return (
    <div
      className={twMerge(
        'mt-2 flex items-center justify-between gap-2 first:mt-0',
        className
      )}
    >
      <span
        className="inline-flex shrink-0 items-center gap-2 text-xs uppercase"
        style={{ color: theme.text.opacity }}
      >
        {icon}
        {label}
      </span>
      <span
        className="truncate text-sm font-normal"
        style={{ color: theme.text.primary }}
      >
        {value}
      </span>
    </div>
  )
}

const EntityCardPanel: FC<EntityCardPanelProps> = ({
  title,
  icon,
  rows,
  className
}) => {
  const { theme } = useTheme()
  return (
    <div
      className={twMerge('min-w-0 rounded-lg border p-3', className)}
      style={{
        backgroundColor: withAlpha(theme.text.primary, 0.03),
        borderColor: withAlpha(theme.border.secondary, 0.4)
      }}
    >
      <div
        className="mb-2 inline-flex items-center gap-1.5 text-xs"
        style={{ color: theme.text.opacity }}
      >
        {icon}
        {title}
      </div>
      <div className="flex flex-col gap-1">
        {rows.map(({ label, value, color }, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-2 text-sm"
          >
            <span className="truncate" style={{ color: theme.text.primary }}>
              {label}
            </span>
            <span
              className="shrink-0 font-semibold"
              style={{ color: color ?? theme.text.primary }}
            >
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

const EntityCard: FC<EntityCardProps> = ({
  title,
  icon,
  iconShape = 'square',
  subtitle,
  headerAction,
  onSelect,
  selected = false,
  footer,
  media,
  children,
  className
}) => {
  const { theme } = useTheme()

  return (
    <div
      className={twMerge(
        'flex h-full flex-col rounded-xl border p-4 shadow-sm',
        className
      )}
      style={{
        backgroundColor: theme.background.primary,
        borderColor: selected ? theme.decoration.main : theme.border.secondary
      }}
    >
      {media && (
        <div className="-mx-4 -mt-4 mb-4 overflow-hidden rounded-t-xl">
          {media}
        </div>
      )}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          {onSelect && <Checkbox checked={selected} onCheck={onSelect} />}
          {icon && (
            <div
              className={twMerge(
                'flex h-10 w-10 shrink-0 items-center justify-center',
                iconShape === 'circle' ? 'rounded-full' : 'rounded-lg'
              )}
              style={{
                backgroundColor: theme.decoration.opacity,
                color: theme.decoration.main
              }}
            >
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <div
              className="truncate font-semibold uppercase"
              style={{ color: theme.text.primary }}
              title={typeof title === 'string' ? title : undefined}
            >
              {title}
            </div>
            {subtitle}
          </div>
        </div>
        {headerAction}
      </div>

      {children && (
        <>
          <EntityCardDivider />
          {children}
        </>
      )}

      {footer && (
        <>
          <EntityCardDivider />
          <div className="mt-auto">{footer}</div>
        </>
      )}
    </div>
  )
}

export { EntityCard, EntityCardRow, EntityCardDivider, EntityCardPanel }
export type { EntityCardPanelRow }
