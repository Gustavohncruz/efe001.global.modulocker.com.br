import { useEffect, useRef, type FC, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { toBlob } from 'html-to-image'
import toast from 'react-hot-toast'
import { useTheme } from '@/theme'

interface CardSnapshotProps {
  active: boolean
  onFinish: () => void
  children: ReactNode
  successMessage?: string
  errorMessage?: string
  width?: number
}

/**
 * @param active monta o card fora da tela e copia a imagem para a área de transferência
 * @param onFinish chamado ao terminar a cópia, com sucesso ou falha — é onde `active` volta a `false`
 * @param width largura do card em px; o padrão reproduz a tela de um celular
 */
const CardSnapshot: FC<CardSnapshotProps> = ({
  active,
  onFinish,
  children,
  successMessage = 'Imagem copiada!',
  errorMessage = 'Não foi possível copiar a imagem.',
  width = 375
}) => {
  const { theme } = useTheme()
  const ref = useRef<HTMLDivElement>(null)
  const onFinishRef = useRef(onFinish)

  useEffect(() => {
    onFinishRef.current = onFinish
  }, [onFinish])

  useEffect(() => {
    if (!active || !ref.current) return

    toBlob(ref.current, {
      backgroundColor: theme.background.primary,
      pixelRatio: 2
    })
      .then((blob) => {
        if (!blob) throw new Error('empty blob')
        return navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ])
      })
      .then(() => toast.success(successMessage))
      .catch(() => toast.error(errorMessage))
      .finally(() => onFinishRef.current())
  }, [active, theme.background.primary, successMessage, errorMessage])

  if (!active) return null

  return createPortal(
    <div
      aria-hidden
      className="pointer-events-none fixed top-0"
      style={{ left: -10000 }}
    >
      <div
        ref={ref}
        className="rounded-xl border p-4"
        style={{
          width,
          backgroundColor: theme.background.primary,
          borderColor: theme.border.secondary,
          color: theme.text.primary
        }}
      >
        {children}
      </div>
    </div>,
    document.body
  )
}

export { CardSnapshot }
