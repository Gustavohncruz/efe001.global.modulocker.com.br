import { QRCodeCanvas } from 'qrcode.react'
import toast from 'react-hot-toast'
import { ModalContainer, Tooltip } from '@/components/common'

const CANVAS_ID = 'technical-qrcode-canvas'
const QUIET_ZONE = 25

interface ModalTechnicalQrCodeProps {
  open: boolean
  ticket?: string
  onClose: () => void
}

const ModalTechnicalQrCode = ({
  open,
  ticket,
  onClose,
}: ModalTechnicalQrCodeProps) => {
  const copyQrCodeImage = () => {
    const canvas = document.getElementById(CANVAS_ID) as HTMLCanvasElement | null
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
      title="QR Code Técnico"
      open={open}
      onClose={onClose}
      closeText="Fechar"
    >
      <div className="flex justify-center p-2">
        {ticket && (
          <Tooltip text="Clique para copiar a imagem">
            <QRCodeCanvas
              id={CANVAS_ID}
              value={ticket}
              size={300}
              className="cursor-pointer p-6"
              style={{ backgroundColor: '#ffffff' }}
              onClick={copyQrCodeImage}
            />
          </Tooltip>
        )}
      </div>
    </ModalContainer>
  )
}

export { ModalTechnicalQrCode }
