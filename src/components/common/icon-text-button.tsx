import type { FC, HTMLAttributes, ReactNode } from 'react'
import { useTheme } from '@/theme'
import classNames from 'classnames'

interface IconTextButtonProps extends HTMLAttributes<HTMLDivElement> {
  icon: ReactNode
  label: string
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'warning'
  iconAlign?: 'left' | 'right'
  /** Use quando a ação depender de algo que ainda não aconteceu. */
  disabled?: boolean
}

const IconTextButton: FC<IconTextButtonProps> = ({
  icon,
  label,
  color = 'primary',
  iconAlign = 'left',
  disabled = false,
  onClick,
  ...rest
}) => {
  const { theme } = useTheme()
  const textColor =
    (theme.text as Record<string, string>)[color] || theme.text.primary
  // const buttonColor =
  //   (theme.background as Record<string, string>)[color] ||
  //   theme.background.primary
  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
      onKeyDown={(e) => {
        if (disabled) return
        if (e.key === 'Enter' || e.key === ' ') onClick?.(e as never)
      }}
      className={classNames(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors',
        disabled
          ? 'cursor-default opacity-40'
          : 'cursor-pointer hover:bg-black/25 active:bg-black/40',
        {
          [`bg-${color}`]: color,
        },
      )}
      style={{ color: textColor }}
      {...rest}
    >
      {iconAlign === 'left' && icon}
      <span>{label}</span>
      {iconAlign === 'right' && icon}
    </div>
  )
}

export { IconTextButton }
