import { useMemo, useState, type FC } from 'react'
import { IconInfoCircle, IconPlayerPlayFilled } from '@tabler/icons-react'
import { ModalContainer, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import {
  useGetVoltsFileThumbnail,
  useGetVoltsFileVideo
} from '@/services/voltstation'

interface CampaignMediaProps {
  mediaId: string
  name?: string
  size?: number
}

const NAME_LIMIT = 32

const CampaignMedia: FC<CampaignMediaProps> = ({ mediaId, name, size }) => {
  const { theme } = useTheme()
  const [openPlayer, setOpenPlayer] = useState(false)

  const { thumbnailUrl } = useGetVoltsFileThumbnail(mediaId)
  const { videoUrl, loadingVideo } = useGetVoltsFileVideo(
    openPlayer ? mediaId : undefined
  )

  const displayName = useMemo(() => {
    if (name && name.length > NAME_LIMIT) return `${name.slice(0, NAME_LIMIT)}...`
    return name
  }, [name])

  const sizeLabel = useMemo(
    () => (size ? `${(size / (1024 * 1024)).toFixed(2)} MB` : undefined),
    [size]
  )

  return (
    <>
      <div className="flex items-center gap-2">
        <div
          role="button"
          aria-label={`Reproduzir ${name ?? 'mídia'}`}
          onClick={() => setOpenPlayer(true)}
          className="relative flex h-[50px] w-[65px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg"
          style={{ backgroundColor: theme.background.tooggle }}
        >
          {thumbnailUrl && (
            <img
              src={thumbnailUrl}
              alt={name ?? 'Mídia'}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-black/25">
            <IconPlayerPlayFilled size={20} className="text-white/90" />
          </div>
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-1 text-sm">
            {displayName}
            {displayName?.endsWith('...') && (
              <Tooltip text={name ?? ''}>
                <IconInfoCircle size={14} color={theme.text.secondary} />
              </Tooltip>
            )}
          </div>
          {sizeLabel && (
            <span className="text-xs" style={{ color: theme.text.secondary }}>
              {sizeLabel}
            </span>
          )}
        </div>
      </div>

      <ModalContainer
        title={name || 'Visualizar Mídia'}
        open={openPlayer}
        onClose={() => setOpenPlayer(false)}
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
            <span
              className="text-sm font-semibold"
              style={{ color: theme.white }}
            >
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
    </>
  )
}

export { CampaignMedia }
