import type { FC } from 'react'
import { IconPlayerPlay, IconVideoOff } from '@tabler/icons-react'
import type {
  IDeliveryPicture,
  IDeliveryVideo
} from '@/pages/condominiums/types/transactions'
import { DeliveryPictures } from './delivery-pictures'

interface OperationMediaProps {
  deliveryId?: string
  videos: IDeliveryVideo[]
  thumbnails: Record<string, string>
  pictures?: IDeliveryPicture[]
  onOpen: (video: IDeliveryVideo) => void
}

const formatDuration = (ms: number) => {
  const total = Math.max(0, Math.round(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60

  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

const OperationMedia: FC<OperationMediaProps> = ({
  deliveryId,
  videos,
  thumbnails,
  pictures,
  onOpen
}) => (
  <div className="mt-2 flex flex-wrap gap-3">
    {!!pictures?.length && (
      <DeliveryPictures deliveryId={deliveryId} pictures={pictures} />
    )}
    {videos.map((video) => (
      <button
        key={video.id}
        type="button"
        onClick={() => onOpen(video)}
        title={`Assistir — ${video.name}`}
        className="group relative h-28 w-44 overflow-hidden rounded-md border border-gray-200 bg-black/5 text-left"
      >
        {thumbnails[video.id] ? (
          <img
            src={thumbnails[video.id]}
            alt={video.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <IconVideoOff size={18} />
          </div>
        )}

        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
          <span className="rounded-full bg-black/60 p-2 text-white">
            <IconPlayerPlay size={18} />
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/60 px-2 py-1 text-[11px] text-white">
          <span className="truncate">{video.name}</span>
          <span>{formatDuration(video.durationMs)}</span>
        </div>
      </button>
    ))}
  </div>
)

export { OperationMedia }
