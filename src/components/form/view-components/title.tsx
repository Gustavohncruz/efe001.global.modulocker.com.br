import type { FC, JSX } from 'react'
import { useTheme } from '@/theme'

const FormTitle: FC<{ title: string; icon?: JSX.Element }> = ({
  title,
  icon
}) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-col gap-2">
      <div
        className="flex gap-2 items-center"
        style={{ color: theme.text.secondary }}
      >
        {icon}
        <h3 className="text-base font-semibold">{title}</h3>
      </div>
      <hr
        className="flex-1 border-t"
        style={{ borderColor: theme.border.secondary }}
      />
    </div>
  )
}
export { FormTitle }
