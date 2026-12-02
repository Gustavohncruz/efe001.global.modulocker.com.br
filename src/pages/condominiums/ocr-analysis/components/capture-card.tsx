import type { FC } from 'react'
import dayjs from 'dayjs'
import { IconEye, IconPhotoOff, IconTrash } from '@tabler/icons-react'
import {
  EntityCard,
  IconButton,
  StatusBadge,
  Tooltip
} from '@/components/common'
import { useTheme } from '@/theme'
import type { IOcrCapture } from '../../types'
import { CONFIDENCE_LABELS, READING_MODE_LABELS } from '../helpers'

interface CaptureCardProps {
  data: IOcrCapture
  imageUrl?: string
  onOpen: (capture: IOcrCapture) => void
  onDelete: (capture: IOcrCapture) => void
}

const CaptureCard: FC<CaptureCardProps> = ({
  data,
  imageUrl,
  onOpen,
  onDelete
}) => {
  const { theme } = useTheme()

  return (
    <div data-testid="ocr-capture-card" className="h-full">
      <EntityCard
        media={
          <button
            type="button"
            aria-label="Abrir captura"
            onClick={() => onOpen(data)}
            className="flex h-44 w-full cursor-pointer items-center justify-center overflow-hidden"
            style={{ backgroundColor: theme.background.secondary }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={`Captura ${data.captureId}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <IconPhotoOff size={40} color={theme.text.opacity} />
            )}
          </button>
        }
        title={data.text || '-'}
        subtitle={
          <div
            className="mt-1 flex flex-col items-start gap-1 text-xs"
            style={{ color: theme.text.opacity }}
          >
            <StatusBadge tone={data.matched ? 'success' : 'error'} dot>
              {data.matched ? 'Encontrado' : 'Não encontrado'}
            </StatusBadge>
            <span>
              {`Confiança: ${CONFIDENCE_LABELS[data.confidence] ?? data.confidence}`}
            </span>
            <span>
              {`Leitura: ${READING_MODE_LABELS[data.readingMode] ?? data.readingMode}`}
            </span>
            <span>
              {data.capturedAt
                ? dayjs(data.capturedAt).format('DD/MM/YYYY HH:mm:ss')
                : '-'}
            </span>
          </div>
        }
        footer={
          <div className="flex justify-end gap-1">
            <Tooltip text="Detalhes">
              <IconButton onClick={() => onOpen(data)} aria-label="Ver detalhes">
                <IconEye size={16} />
              </IconButton>
            </Tooltip>
            <Tooltip text="Excluir">
              <IconButton
                onClick={() => onDelete(data)}
                aria-label="Excluir captura"
              >
                <IconTrash size={16} color={theme.text.error} />
              </IconButton>
            </Tooltip>
          </div>
        }
      />
    </div>
  )
}

export { CaptureCard }
