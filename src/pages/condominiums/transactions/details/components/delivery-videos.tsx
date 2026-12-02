import { useEffect, useMemo } from 'react'
import { IconVideoOff } from '@tabler/icons-react'
import type {
  IDeliveryPicture,
  IDeliveryVideo,
  ITransactionVideoSummary
} from '@/pages/condominiums/types/transactions'
import { groupVideoSessions } from '../../helpers'
import { useVideoPlayer } from '../../components/use-video-player'
import { VideoPlayerModal } from '../../components/video-player-modal'
import { OperationTimeline } from './operation-timeline'

interface Props {
  deliveryId?: string
  videos: IDeliveryVideo[]
  summary?: ITransactionVideoSummary
  loading?: boolean
  pictures?: IDeliveryPicture[]
  failedPickupSessionId?: string
}

/**
 * @param hasVideos se já há vídeo pronto para listar
 * @returns o aviso do estado do vídeo, ou nada quando há o que listar
 */
const stateMessage = (
  summary: ITransactionVideoSummary | undefined,
  hasVideos: boolean
) => {
  if (summary?.state === 'PROCESSING') {
    return 'Processando o vídeo da operação — assim que terminar ele aparece aqui.'
  }
  if (summary?.state === 'FAILED') {
    return 'O vídeo desta operação não pôde ser processado.'
  }
  return hasVideos ? undefined : 'Nenhum vídeo disponível'
}

export const DeliveryVideos = ({
  deliveryId,
  videos,
  summary,
  loading,
  pictures,
  failedPickupSessionId
}: Props) => {
  const player = useVideoPlayer(deliveryId)
  const { thumbnails, loadThumbnails } = player

  useEffect(() => {
    loadThumbnails(videos)
  }, [videos, loadThumbnails])

  const listable =
    summary?.state !== 'PROCESSING' && summary?.state !== 'FAILED'

  const sessions = useMemo(
    () => (listable ? groupVideoSessions(videos) : []),
    [listable, videos]
  )

  if (loading) {
    return (
      <div className="flex h-24 items-center justify-center">
        <span className="text-sm">Carregando vídeos…</span>
      </div>
    )
  }

  const message = stateMessage(summary, videos.length > 0)

  return (
    <>
      <div className="flex flex-col gap-4">
        {message && (
          <div className="flex h-24 flex-col items-center justify-center gap-1">
            {summary?.state === 'FAILED' && <IconVideoOff size={20} />}
            <span className="text-sm">{message}</span>
          </div>
        )}

        <OperationTimeline
          deliveryId={deliveryId}
          sessions={sessions}
          thumbnails={thumbnails}
          pictures={pictures}
          failedPickupSessionId={failedPickupSessionId}
          onOpen={(video) => player.open(videos, video)}
        />
      </div>

      <VideoPlayerModal {...player} />
    </>
  )
}
