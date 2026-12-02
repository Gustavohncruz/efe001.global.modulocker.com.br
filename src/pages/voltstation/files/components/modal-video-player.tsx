import type { FC } from 'react'
import { ModalContainer } from '@/components/common'
import { useTheme } from '@/theme'
import { useGetVoltsFileVideo } from '@/services/voltstation'

interface ModalVideoPlayerProps {
  open: boolean
  fileId?: string
  title?: string
  onClose: () => void
}

const ModalVideoPlayer: FC<ModalVideoPlayerProps> = ({
  open,
  fileId,
  title,
  onClose
}) => {
  const { theme } = useTheme()
  const { videoUrl, loadingVideo } = useGetVoltsFileVideo(open ? fileId : undefined)

  return (
    <ModalContainer
      title={title || 'Visualizar Mídia'}
      open={open}
      onClose={onClose}
      size="sm"
    >
      <div
        className="mx-auto flex items-center justify-center overflow-hidden rounded-lg"
        style={{
          aspectRatio: '9 / 16',
          maxHeight: 'calc(100vh - 220px)',
          backgroundColor: '#000'
        }}
      >
        {loadingVideo || !videoUrl ? (
          <span className="text-sm font-semibold" style={{ color: theme.white }}>
            Carregando...
          </span>
        ) : (
          <video
            src={videoUrl}
            controls
            autoPlay
            loop
            className="h-full w-full object-contain"
          />
        )}
      </div>
    </ModalContainer>
  )
}

export { ModalVideoPlayer }
