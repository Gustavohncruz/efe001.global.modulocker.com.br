import type { FC } from 'react'
import dayjs from 'dayjs'
import {
  IconAlertCircleFilled,
  IconCircleCheckFilled
} from '@tabler/icons-react'
import { Chip, StepsTimeline, type ITimelineStep } from '@/components/common'
import { useTheme } from '@/theme'
import type {
  IDeliveryPicture,
  IDeliveryVideo,
  TDeliveryVideoKind
} from '@/pages/condominiums/types/transactions'
import type { IVideoSession } from '../../helpers'
import { OperationMedia } from './operation-media'

const KIND_LABEL: Record<TDeliveryVideoKind, string> = {
  DELIVERY: 'Entrega',
  CORREIOS: 'Entrega (Correios)',
  PICKUP: 'Retirada',
  ADMIN_COLLECT: 'Coleta pelo administrador',
  ADMIN_APPEND: 'Adição pelo administrador',
  ADMIN_OPEN: 'Abertura pelo administrador'
}

const KIND_FALLBACK_LABEL = 'Vídeo da operação'

const DELIVERY_KINDS: (TDeliveryVideoKind | null)[] = ['DELIVERY', 'CORREIOS']

const COUNTERS: { label: string; kinds: (TDeliveryVideoKind | null)[] }[] = [
  { label: 'Entrega', kinds: DELIVERY_KINDS },
  { label: 'Adição', kinds: ['ADMIN_APPEND'] },
  { label: 'Retirada', kinds: ['PICKUP'] },
  { label: 'Coleta', kinds: ['ADMIN_COLLECT'] }
]

/**
 * @param kind momento da operação; nulo em gravação antiga, sem tipo
 * @returns rótulo da gravação em pt-BR
 */
const kindLabel = (kind: TDeliveryVideoKind | null) =>
  (kind && KIND_LABEL[kind]) ?? KIND_FALLBACK_LABEL

/**
 * @returns o rótulo de cada gravação; adições ganham o número quando há mais de uma
 */
const sessionLabels = (sessions: IVideoSession[]) => {
  const appends = sessions.filter((session) => session.kind === 'ADMIN_APPEND')
  return sessions.map((session) => {
    const index = appends.indexOf(session)
    const label = kindLabel(session.kind)
    return appends.length > 1 && index >= 0 ? `${label} · ${index + 1}ª` : label
  })
}

/**
 * @param ms início da gravação em epoch ms
 */
const formatStart = (ms: number) =>
  Number.isNaN(ms) ? undefined : dayjs(ms).format('DD/MM HH:mm')

interface OperationTimelineProps {
  deliveryId?: string
  sessions: IVideoSession[]
  thumbnails: Record<string, string>
  pictures?: IDeliveryPicture[]
  failedPickupSessionId?: string
  onOpen: (video: IDeliveryVideo) => void
}

const OperationTimeline: FC<OperationTimelineProps> = ({
  deliveryId,
  sessions,
  thumbnails,
  pictures,
  failedPickupSessionId,
  onOpen
}) => {
  const { theme } = useTheme()
  const success = theme.text.success ?? theme.decoration.main
  const labels = sessionLabels(sessions)
  const photoOwner = sessions.find((session) =>
    DELIVERY_KINDS.includes(session.kind)
  )

  const steps: ITimelineStep[] = sessions.map((session, index) => {
    const failed = session.sessionId === failedPickupSessionId
    return {
      Icon: failed ? IconAlertCircleFilled : IconCircleCheckFilled,
      color: failed ? theme.text.error : success,
      datetime: formatStart(session.startedAt),
      step: (
        <span className="flex flex-wrap items-center gap-2">
          <span>{labels[index]}</span>
          {failed && (
            <span
              className="text-xs font-semibold"
              style={{ color: theme.text.error }}
            >
              Falha ao abrir a porta
            </span>
          )}
        </span>
      ),
      description: (
        <OperationMedia
          deliveryId={deliveryId}
          videos={session.videos}
          thumbnails={thumbnails}
          pictures={session === photoOwner ? pictures : undefined}
          onOpen={onOpen}
        />
      )
    }
  })

  if (!photoOwner && pictures?.length) {
    steps.unshift({
      Icon: IconCircleCheckFilled,
      color: success,
      datetime: dayjs(pictures[0].capturedAt).format('DD/MM HH:mm'),
      step: KIND_LABEL.DELIVERY,
      description: (
        <OperationMedia
          deliveryId={deliveryId}
          videos={[]}
          thumbnails={thumbnails}
          pictures={pictures}
          onOpen={onOpen}
        />
      )
    })
  }

  if (!steps.length) return null

  return (
    <div className="flex flex-col gap-4">
      {sessions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {COUNTERS.map(({ label, kinds }) => {
            const count = sessions.filter((session) =>
              kinds.includes(session.kind)
            ).length
            return (
              <Chip key={label} active={count > 0}>
                {`${label} (${count})`}
              </Chip>
            )
          })}
        </div>
      )}
      <StepsTimeline iconVariant="plain" steps={steps} />
    </div>
  )
}

export { OperationTimeline }
