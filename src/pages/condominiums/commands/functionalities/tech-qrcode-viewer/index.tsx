import type { FC } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import toast from 'react-hot-toast'
import { ModalContainer, SkeletonBlock, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'

const CANVAS_ID = 'tech-qrcode-viewer-canvas'
const QUIET_ZONE = 25

interface TechQrCodeViewerProps {
  open: boolean
  onClose: () => void
  qrcode?: string
  loading?: boolean
}

const TechQrCodeViewer: FC<TechQrCodeViewerProps> = ({
  open,
  onClose,
  qrcode,
  loading = false
}) => {
  const { theme } = useTheme()

  const copyQrCodeImage = () => {
    const canvas = document.getElementById(
      CANVAS_ID
    ) as HTMLCanvasElement | null
    if (!canvas) return

    const bordered = document.createElement('canvas')
    bordered.width = canvas.width + QUIET_ZONE * 2
    bordered.height = canvas.height + QUIET_ZONE * 2

    const ctx = bordered.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, bordered.width, bordered.height)
    ctx.drawImage(canvas, QUIET_ZONE, QUIET_ZONE)

    bordered.toBlob((blob) => {
      if (!blob) return
      navigator.clipboard
        .write([new ClipboardItem({ 'image/png': blob })])
        .then(() => toast.success('QR Code copiado!'))
        .catch(() => toast.error('Erro ao copiar o QR Code.'))
    })
  }

  return (
    <ModalContainer
      title="QR Code Téc."
      open={open}
      size="lg"
      onClose={onClose}
      closeText="Fechar"
    >
      <div className="flex justify-center p-2">
        {loading ? (
          <SkeletonBlock className="size-75 animate-pulse rounded-lg" />
        ) : qrcode ? (
          <Tooltip text="Clique para copiar a imagem">
            <QRCodeCanvas
              id={CANVAS_ID}
              value={qrcode}
              size={300}
              className="cursor-pointer p-6"
              style={{ backgroundColor: '#ffffff' }}
              onClick={copyQrCodeImage}
            />
          </Tooltip>
        ) : (
          <span className="text-sm" style={{ color: theme.text.secondary }}>
            Nenhum QR Code disponível.
          </span>
        )}
      </div>
    </ModalContainer>
  )
}

export { TechQrCodeViewer }
