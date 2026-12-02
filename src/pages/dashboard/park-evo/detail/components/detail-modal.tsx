import type { FC, ReactNode } from 'react'
import { ModalContainer } from '@/components/common'
import { useTheme } from '@/theme'

interface DetailModalProps {
  open: boolean
  title: string
  subtitle?: string
  width?: number
  onClose: () => void
  children: ReactNode
}

const DetailModal: FC<DetailModalProps> = ({
  open,
  title,
  subtitle,
  width = 960,
  onClose,
  children
}) => {
  const { theme } = useTheme()

  return (
    <ModalContainer open={open} title={title} size="noSize" onClose={onClose}>
      <div
        className="flex flex-col gap-3 text-left"
        style={{ width: `min(${width}px, calc(100vw - 5rem))` }}
      >
        {subtitle && (
          <span className="text-[13px]" style={{ color: theme.text.opacity }}>
            {subtitle}
          </span>
        )}
        <div className="max-h-[65vh] min-w-0 overflow-y-auto">{children}</div>
      </div>
    </ModalContainer>
  )
}

export { DetailModal }
