import { useEffect, useState, type FC, type JSX, type ReactNode } from 'react'
import { useTheme } from '@/theme'
import { Button } from '@/components/form/button'
import { Overlay } from '@/components/common/overlay'

type ModalSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

const sizeClasses: Record<ModalSize, string> = {
  xs: 'max-w-xs',
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
}

interface ModalProps {
  title: string
  text?: string
  children?: ReactNode
  open: boolean
  size?: ModalSize
  onClose: () => void
  onConfirm: () => void
  loading?: boolean
  Icon?: JSX.Element
  confirmText?: string
  closeText?: string
  /** Segundos que o botão de confirmar fica bloqueado a cada abertura. */
  confirmDelaySecs?: number
}

interface DelayedConfirmButtonProps {
  label: string
  delaySecs: number
  disabled: boolean
  onClick: () => void
}

/**
 * Só libera o clique depois da contagem. Monta junto com o conteúdo do modal,
 * que o `Overlay` desmonta ao fechar, então a contagem reinicia a cada abertura.
 */
const DelayedConfirmButton: FC<DelayedConfirmButtonProps> = ({
  label,
  delaySecs,
  disabled,
  onClick
}) => {
  const [secsLeft, setSecsLeft] = useState(delaySecs)

  useEffect(() => {
    if (secsLeft <= 0) return

    const timer = setTimeout(() => setSecsLeft(secsLeft - 1), 1000)

    return () => clearTimeout(timer)
  }, [secsLeft])

  return (
    <Button
      label={secsLeft > 0 ? `${label} (${secsLeft}s)` : label}
      variant="primary"
      onClick={onClick}
      disabled={disabled || secsLeft > 0}
    />
  )
}

const Modal: FC<ModalProps> = ({
  title,
  text,
  children,
  open,
  size = 'sm',
  onClose,
  onConfirm,
  loading = false,
  Icon,
  confirmText = 'Confirmar',
  closeText = 'Cancelar',
  confirmDelaySecs,
}) => {
  const { theme } = useTheme()

  return (
    <Overlay
      open={open}
      layer="modal"
      className="overflow-y-auto p-4"
      onBackdropClick={onClose}
    >
      <div
        className={`relative m-auto w-full rounded-xl p-6 shadow-xl ${sizeClasses[size]}`}
        style={{ backgroundColor: theme.background.secondary }}
      >
        <h2
          className="flex gap-2 items-center mb-4 text-lg font-semibold"
          style={{ color: theme.text.primary }}
        >
          {Icon && <span className="mr-2">{Icon}</span>}
          {title}
        </h2>
        <hr className="mb-5" style={{ borderColor: theme.border.secondary }} />

        <div className="mb-6 text-sm" style={{ color: theme.text.primary }}>
          {children ?? <p>{text}</p>}
        </div>

        <div className="flex justify-end gap-3">
          <Button
            label={closeText}
            variant="outline"
            onClick={onClose}
            disabled={loading}
          />
          {confirmDelaySecs ? (
            <DelayedConfirmButton
              label={confirmText}
              delaySecs={confirmDelaySecs}
              disabled={loading}
              onClick={onConfirm}
            />
          ) : (
            <Button
              label={confirmText}
              variant="primary"
              onClick={onConfirm}
              disabled={loading}
            />
          )}
        </div>
      </div>
    </Overlay>
  )
}

export { Modal }
