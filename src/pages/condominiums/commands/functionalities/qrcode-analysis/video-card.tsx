import { useEffect, useState, type FC } from 'react'
import dayjs from 'dayjs'
import {
  IconDownload,
  IconFileTypePdf,
  IconPlayerPlayFilled,
  IconTrash,
  IconVideoOff
} from '@tabler/icons-react'
import { IconButton, StatusBadge, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import type { IDebugVideo, IQrConversionEvent } from '../../types'

interface VideoCardProps {
  video: IDebugVideo
  /** Busca o poster da captura (objectURL) — vem do service da funcionalidade. */
  getThumbnail: (fileId: string) => Promise<string>
  onPlay: (video: IDebugVideo) => void
  onDownload: (video: IDebugVideo, kind: 'video' | 'pdf') => void
  onDelete: (video: IDebugVideo) => void
}

const formatDuration = (ms: number) => {
  if (!ms || ms <= 0) return '-'

  const total = Math.round(ms / 1000)
  const minutes = Math.floor(total / 60)
  const seconds = total % 60

  return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`
}

/**
 * Resume as conversões de QR da captura: contagem de válidas/inválidas e o
 * último EZVault aberto (evcode/box) por uma conversão válida.
 */
const summarizeConversions = (conversions?: IQrConversionEvent[]) => {
  const list = conversions ?? []
  const valid = list.filter((item) => item.valid).length
  const opened = [...list]
    .reverse()
    .find((item) => item.valid && item.ezvault)?.ezvault

  const openedLabel = opened
    ? [opened.evcode, opened.box != null ? `box ${opened.box}` : '']
        .filter(Boolean)
        .join(' · ')
    : ''

  return { valid, invalid: list.length - valid, openedLabel }
}

const VideoCard: FC<VideoCardProps> = ({
  video,
  getThumbnail,
  onPlay,
  onDownload,
  onDelete
}) => {
  const { theme } = useTheme()
  const [thumbUrl, setThumbUrl] = useState<string>()

  const conversions = summarizeConversions(video.metadata?.conversions)

  useEffect(() => {
    let objectUrl: string | undefined
    let active = true

    getThumbnail(video.id)
      .then((url) => {
        if (!active) {
          URL.revokeObjectURL(url)
          return
        }
        objectUrl = url
        setThumbUrl(url)
      })
      .catch(() => {
        /* sem thumbnail: mantém o placeholder */
      })

    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video.id])

  return (
    <div
      className="flex w-60 flex-col overflow-hidden rounded-xl border"
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary
      }}
    >
      <button
        type="button"
        onClick={() => onPlay(video)}
        className="group relative flex h-75 cursor-pointer items-center justify-center overflow-hidden bg-black"
      >
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt={video.fileName}
            className="h-full w-full object-contain"
          />
        ) : (
          <IconVideoOff size={40} color={theme.text.opacity} />
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition-opacity group-hover:opacity-100">
          <IconPlayerPlayFilled size={48} color="#fff" />
        </span>
      </button>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="mb-1 flex flex-wrap gap-1.5">
          <StatusBadge tone={video.qrDetected ? 'success' : 'default'} dot>
            {video.qrDetected ? 'QR lido' : 'sem QR'}
          </StatusBadge>
          {!video.cameraRunning && (
            <StatusBadge tone="warning" dot>
              câmera parada
            </StatusBadge>
          )}
          {conversions.valid > 0 && (
            <StatusBadge tone="success">
              {`${conversions.valid} conv. válida${conversions.valid > 1 ? 's' : ''}`}
            </StatusBadge>
          )}
          {conversions.invalid > 0 && (
            <StatusBadge tone="error">
              {`${conversions.invalid} inválida${conversions.invalid > 1 ? 's' : ''}`}
            </StatusBadge>
          )}
        </div>

        <span
          className="truncate text-sm font-semibold"
          title={video.fileName}
          style={{ color: theme.text.primary }}
        >
          {video.fileName}
        </span>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {dayjs(video.createdAt).format('DD/MM/YYYY HH:mm:ss')}
        </span>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {`Duração: ${formatDuration(video.durationMs)}`}
          {video.metadata?.decodeCount
            ? ` · ${video.metadata.decodeCount} leitura(s)`
            : ''}
        </span>
        {conversions.openedLabel && (
          <span
            className="truncate text-xs"
            title={conversions.openedLabel}
            style={{ color: theme.text.opacity }}
          >
            {`EZVault aberto: ${conversions.openedLabel}`}
          </span>
        )}
      </div>

      <div className="flex justify-end gap-1 p-2 pt-0">
        <Tooltip text="Reproduzir">
          <IconButton onClick={() => onPlay(video)}>
            <IconPlayerPlayFilled size={16} />
          </IconButton>
        </Tooltip>
        <Tooltip text="Baixar vídeo">
          <IconButton onClick={() => onDownload(video, 'video')}>
            <IconDownload size={16} />
          </IconButton>
        </Tooltip>
        <Tooltip text="Baixar PDF de análise">
          <IconButton onClick={() => onDownload(video, 'pdf')}>
            <IconFileTypePdf size={16} />
          </IconButton>
        </Tooltip>
        <Tooltip text="Excluir">
          <IconButton onClick={() => onDelete(video)}>
            <IconTrash size={16} color={theme.text.error} />
          </IconButton>
        </Tooltip>
      </div>
    </div>
  )
}

export { VideoCard }
