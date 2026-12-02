import type { FC } from 'react'
import { IconPlayerPlayFilled } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { useGetVoltsFileThumbnail } from '@/services/voltstation'

interface FileThumbnailProps {
  fileId: string
  title: string
  onPlay: () => void
}

const FileThumbnail: FC<FileThumbnailProps> = ({ fileId, title, onPlay }) => {
  const { theme } = useTheme()
  const { thumbnailUrl, loadingThumbnail } = useGetVoltsFileThumbnail(fileId)

  return (
    <div
      role="button"
      aria-label={`Reproduzir ${title}`}
      onClick={onPlay}
      className="group relative w-full cursor-pointer overflow-hidden rounded-lg"
      style={{ aspectRatio: '9 / 16', backgroundColor: theme.background.tooggle }}
    >
      {loadingThumbnail || !thumbnailUrl ? (
        <div
          className="h-full w-full animate-pulse"
          style={{ backgroundColor: theme.background.tooggle }}
        />
      ) : (
        <img
          src={thumbnailUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      )}

      <div className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-80 transition-opacity group-hover:opacity-100">
        <IconPlayerPlayFilled size={44} className="text-white/90" />
      </div>
    </div>
  )
}

export { FileThumbnail }
