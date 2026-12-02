import type { CSSProperties } from 'react'
import { twMerge } from 'tailwind-merge'
import { useTheme } from '@/theme/theme-wrapper'

interface LabelProps {
  label: string
  required?: boolean
  style?: CSSProperties
  /** Ajusta tipografia/espaçamento onde o rótulo padrão é grande demais. */
  className?: string
}

const Label = ({
  label,
  required = false,
  style,
  className,
  ...props
}: LabelProps) => {
  const { theme } = useTheme()

  return (
    <label
      className={twMerge('mb-1 text-sm font-medium', className)}
      style={{ color: theme.text.primary, ...style }}
      {...props}
    >
      {label} {required && <span style={{ color: theme.text.error }}>*</span>}
    </label>
  )
}

export { Label }
