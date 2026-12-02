import type { FC, ReactNode, Ref } from 'react'
import { useTheme } from '@/theme'

interface ActionBarProps {
  ref?: Ref<HTMLDivElement>
  children: ReactNode
}

const ActionBar: FC<ActionBarProps> = ({ ref, children }) => {
  const { theme } = useTheme()

  return (
    <div
      ref={ref}
      className="sticky bottom-0 w-full border-t px-4 pt-3"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary,
        paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))'
      }}
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
        {children}
      </div>
    </div>
  )
}

export { ActionBar }
