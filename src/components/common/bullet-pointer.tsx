import type { FC } from 'react'
import { useTheme } from '@/theme'

interface BulletPointerProps {
  mode: 'text'
  children?: React.ReactNode
}

const BulletPointer: FC<BulletPointerProps> = ({ mode, children }) => {
  const { theme } = useTheme()

  if (mode === 'text') {
    return (
      <div
        className="flex w-8 h-8 border rounded-full text-xs font-medium py-0.5 items-center justify-center uppercase"
        style={{
          borderColor: theme.decoration.main,
          backgroundColor: theme.decoration.opacity,
        }}
      >
        {children}
      </div>
    )
  }
  return null
}

export { BulletPointer }
