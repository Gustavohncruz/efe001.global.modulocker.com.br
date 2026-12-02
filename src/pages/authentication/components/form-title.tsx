import type { FC } from 'react'
import { useTheme } from '@/theme'

const FormTitle: FC<{ children: string }> = ({ children }) => {
  const { theme } = useTheme()
  return (
    <div
      className="flex justify-center my-7 text-4xl font-semibold"
      style={{ color: theme.text.primary }}
    >
      {children}
    </div>
  )
}

export { FormTitle }
