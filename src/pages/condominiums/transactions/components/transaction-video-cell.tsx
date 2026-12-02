import { useEffect, useMemo, type FC } from 'react'
import { IconPhotoOff, IconPlayerPlay } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { useDeliveryVideosService } from '../services'
import type { ITransactionsResponse } from '../../types'
import { useVideoPlayer } from './use-video-player'
import { VideoPlayerModal } from './video-player-modal'

const Frame: FC<{ children: React.ReactNode; title?: string }> = ({
  children,
  title
}) => {
  const { theme } = useTheme()

  return (
    <div
      title={title}
      className="relative flex aspect-video w-24 shrink-0 items-center justify-center overflow-hidden rounded-md border"
      style={{ borderColor: theme.border.secondary }}
    >
      {children}
    </div>
  )
}

const EmptyFrame: FC<{ title: string }> = ({ title }) => {
  const { theme } = useTheme()

  return (
    <Frame title={title}>
      <IconPhotoOff size={18} style={{ color: theme.text.opacity }} />
    </Frame>
  )
}

interface Props {
  transaction: ITransactionsResponse
}

const TransactionVideoCell: FC<Props> = ({ transaction }) => {
  const { theme } = useTheme()

  const state = transaction.video?.state ?? 'NONE'
  const available = state === 'AVAILABLE'

  const { videos } = useDeliveryVideosService(
    available ? transaction.id : undefined
  )

  const player = useVideoPlayer(transaction.id)
  const { loadThumbnails } = player

  const cover = useMemo(() => {
    const newest = [...videos].sort(
      (a, b) =>
        Number(b.firstSampleWallClockMs) - Number(a.firstSampleWallClockMs)
    )
    return newest.find((video) => video.hasThumbnail) ?? newest[0]
  }, [videos])

  const thumbnail = cover ? player.thumbnails[cover.id] : undefined

  useEffect(() => {
    if (cover) loadThumbnails([cover])
  }, [cover, loadThumbnails])

  if (state === 'PROCESSING')
    return (
      <Frame title="Processando o vídeo da operação">
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          Processando
        </span>
      </Frame>
    )

  if (state === 'FAILED')
    return <EmptyFrame title="O vídeo desta operação não pôde ser processado" />

  if (!available || !cover) return <EmptyFrame title="Sem vídeo" />

  return (
    <>
      <button
        type="button"
        aria-label={`Assistir — ${cover.name}`}
        onClick={() => player.open(videos)}
        className={`group w-fit text-left ${thumbnail ? 'cursor-pointer' : ''}`}
      >
        <Frame title={`Assistir — ${cover.name}`}>
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={cover.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <IconPhotoOff size={18} style={{ color: theme.text.opacity }} />
          )}

          <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
            <span className="rounded-full bg-black/60 p-1.5 text-white">
              <IconPlayerPlay size={14} />
            </span>
          </span>

          {videos.length > 1 && (
            <span className="absolute right-0 bottom-0 bg-black/60 px-1 text-[10px] text-white">
              +{videos.length - 1}
            </span>
          )}
        </Frame>
      </button>

      <VideoPlayerModal {...player} />
    </>
  )
}

export { TransactionVideoCell }
