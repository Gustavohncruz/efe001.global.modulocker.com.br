import { useState } from 'react'
import { useTheme } from '@/theme'

const FunctionalButton = ({
  label,
  Icon,
  fn,
  disabled = false,
  active = false,
  size = 'large'
}: {
  label?: string
  Icon: React.ReactNode
  fn: () => void
  disabled?: boolean
  active?: boolean
  tooltip?: boolean
  size?: 'small' | 'medium' | 'large'
  textLabel?: boolean
}) => {
  const { theme } = useTheme()
  const [hovered, setHovered] = useState(false)
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`flex flex-col items-center justify-center gap-1 rounded-lg border-2 p-1 transition-all duration-200 ${
          size === 'small'
            ? 'h-8 w-8'
            : size === 'medium'
              ? 'h-12 w-12'
              : 'h-18 w-21'
        } ${
          disabled
            ? 'cursor-not-allowed opacity-40'
            : 'cursor-pointer hover:shadow-md active:scale-90'
        }`}
        style={{
          borderColor: theme.decoration.main,
          backgroundColor:
            active || (!disabled && hovered)
              ? theme.decoration.event
              : theme.decoration.opacity,
          boxShadow: active
            ? `0 0 0 3px ${theme.decoration.opacity}`
            : undefined
        }}
        onMouseEnter={() => !disabled && setHovered(true)}
        onMouseLeave={() => !disabled && setHovered(false)}
        onClick={() => !disabled && fn()}
      >
        {Icon}
        {label && size === 'large' && (
          <div
            className="text-center text-xs font-medium"
            style={{
              color: disabled ? theme.text.opacity : theme.text.primary
            }}
          >
            {label}
          </div>
        )}
      </div>
    </div>
  )
}

export { FunctionalButton }
