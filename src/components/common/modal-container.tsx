import type { FC, ReactNode } from 'react'
import { IconX } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { Button } from '@/components/form/button'
import { IconButton } from '@/components/common/icon-button'
import { Overlay } from '@/components/common/overlay'

type ModalSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full' | 'noSize'

const sizeClasses: Record<ModalSize, string> = {
  xs: 'w-full max-w-xs',
  sm: 'w-full max-w-sm',
  md: 'w-full max-w-md',
  lg: 'w-full max-w-lg',
  xl: 'w-full max-w-xl',
  '2xl': 'w-full max-w-2xl',
  full: 'w-full',
  noSize: 'w-fit max-w-full min-w-0 sm:min-w-sm'
}

interface ModalContainerProps {
  title: string | ReactNode
  children: ReactNode
  open: boolean
  size?: ModalSize
  onClose: () => void
  closeText?: string
  onConfirm?: () => void
  confirmText?: string
  confirmDisabled?: boolean
  loading?: boolean
}

const ModalContainer: FC<ModalContainerProps> = ({
  title,
  children,
  open,
  size = 'md',
  onClose,
  closeText = 'Cancelar',
  onConfirm,
  confirmText = 'Confirmar',
  confirmDisabled = false,
  loading = false
}) => {
  const { theme } = useTheme()

  const hasFooter = Boolean(onConfirm)

  return (
    <Overlay
      open={open}
      layer="modal"
      className="overflow-y-auto p-4"
      onBackdropClick={loading ? undefined : onClose}
    >
      <div
        className={`relative m-auto rounded-xl p-6 shadow-xl ${sizeClasses[size]}`}
        style={{ backgroundColor: theme.background.secondary }}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2
            className="text-lg font-semibold"
            style={{ color: theme.text.primary }}
          >
            {title}
          </h2>
          {!hasFooter && (
            <IconButton onClick={loading ? undefined : onClose}>
              <IconX size={20} color={theme.text.primary} />
            </IconButton>
          )}
        </div>
        <hr className="mb-5" style={{ borderColor: theme.border.secondary }} />

        <div className={hasFooter ? 'mb-10' : ''}>{children}</div>

        {hasFooter && (
          <div className="flex justify-end gap-3">
            <Button
              label={closeText}
              variant="outline"
              onClick={onClose}
              disabled={loading}
            />
            <Button
              label={confirmText}
              variant="primary"
              onClick={onConfirm}
              disabled={loading || confirmDisabled}
            />
          </div>
        )}
      </div>
    </Overlay>
  )
}

export { ModalContainer }
