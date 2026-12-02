import type { CSSProperties, FC } from 'react'
import { twMerge } from 'tailwind-merge'
import { useTheme } from '@/theme'

interface SkeletonBlockProps {
  className?: string
  style?: CSSProperties
}

const SkeletonBlock: FC<SkeletonBlockProps> = ({ className, style }) => {
  const { theme } = useTheme()

  return (
    <div
      className={twMerge('rounded', className)}
      style={{ backgroundColor: theme.border.secondary, ...style }}
    />
  )
}

export { SkeletonBlock }
