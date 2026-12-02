import type { FC } from 'react'
import {
  IconAlertCircleFilled,
  IconCircleCheckFilled,
  IconCircle,
  IconPlayerPlay
} from '@tabler/icons-react'
import { StepsTimeline } from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'
import type { ITransactionSteps } from '../../../types'
import { DOOR_ERROR_STEPS } from '../../helpers'

/** Formata data/hora do passo (dd/mm · hh:mm:ss). */
const formatStepDate = (date?: string | null): string => {
  if (!date) return ''
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return ''
  const day = parsed.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit'
  })
  const time = parsed.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
  return `${day} · ${time}`
}

interface TransactionHistoryProps {
  steps?: ITransactionSteps[]
  onShowPickupVideo?: () => void
}

const TransactionHistory: FC<TransactionHistoryProps> = ({
  steps,
  onShowPickupVideo
}) => {
  const { theme } = useTheme()

  const items = steps ?? []

  if (!items.length) {
    return (
      <p className="mt-1 text-xs" style={{ color: theme.text.opacity }}>
        Sem histórico disponível
      </p>
    )
  }

  return (
    <div className="mt-3">
      <StepsTimeline
        iconVariant="plain"
        steps={items.map((item) => {
          // Passo sem `at` ainda não aconteceu: marcador vazado e texto apagado.
          const isDone = Boolean(item?.at)
          const isError = isDone && DOOR_ERROR_STEPS.includes(item.step)
          const showVideo =
            isError &&
            item.step === 'DOOR_ERROR_ON_PICKUP' &&
            !!onShowPickupVideo
          const doneColor = isError
            ? theme.text.error
            : (theme.text.success ?? theme.decoration.main)

          return {
            Icon: isError
              ? IconAlertCircleFilled
              : isDone
                ? IconCircleCheckFilled
                : IconCircle,
            color: isDone ? doneColor : theme.text.opacity,
            datetime: isDone ? formatStepDate(item.at) : undefined,
            description: isDone ? item.description : undefined,
            step: (
              <div className="flex flex-wrap items-center gap-1">
                <span
                  className={isError ? 'font-semibold' : undefined}
                  style={{
                    color: isError
                      ? theme.text.error
                      : isDone
                        ? theme.text.primary
                        : theme.text.opacity
                  }}
                >
                  {item.title}
                </span>
                {!isDone && (
                  <span
                    className="text-xs"
                    style={{ color: theme.text.opacity }}
                  >
                    Aguardando
                  </span>
                )}
                {showVideo && (
                  <Button
                    label="Ver vídeo"
                    icon={<IconPlayerPlay size={14} />}
                    variant="outline"
                    size="sm"
                    onClick={onShowPickupVideo}
                  />
                )}
              </div>
            )
          }
        })}
      />
    </div>
  )
}

export { TransactionHistory }
