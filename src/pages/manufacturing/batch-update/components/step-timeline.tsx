import { type FC, useMemo } from 'react'
import dayjs from 'dayjs'
import { ProgressBar, StepsTimeline } from '@/components/common'
import { useTheme } from '@/theme'
import type { ICampaignTarget, ICampaignTargetStep } from '../../types'
import { stepMetaFor } from './step-labels'

interface StepTimelineProps {
  target: ICampaignTarget
}

const fmt = (iso?: string | null) =>
  iso ? dayjs(iso).format('DD/MM HH:mm:ss') : '—'

const toneColorKey: Record<
  string,
  'primary' | 'success' | 'warning' | 'error' | 'secondary'
> = {
  primary: 'primary',
  success: 'success',
  warning: 'warning',
  error: 'error',
  default: 'secondary'
}

const StepTimeline: FC<StepTimelineProps> = ({ target }) => {
  const { theme } = useTheme()
  const steps = useMemo<ICampaignTargetStep[]>(
    () => target.steps ?? [],
    [target.steps]
  )

  const toneColor = (tone: string) => {
    const key = toneColorKey[tone] ?? 'secondary'
    switch (key) {
      case 'primary':
        return theme.decoration.main
      case 'success':
        return theme.text.success ?? theme.decoration.main
      case 'warning':
        return theme.text.warning ?? theme.decoration.main
      case 'error':
        return theme.text.error ?? theme.decoration.main
      default:
        return theme.text.opacity
    }
  }

  const firstAt = (name: string) =>
    steps.find((step) => step.step === name)?.at ?? null

  const milestones = [
    { label: 'Notificado', at: target.notifiedAt },
    {
      label: 'Início do download',
      at: firstAt('DOWNLOAD_START') ?? firstAt('DOWNLOADING')
    },
    {
      label: 'Início da gravação',
      at: firstAt('START_INSTALL') ?? firstAt('INSTALLING')
    },
    {
      label: 'Confirmação da versão',
      at: target.applied ? (firstAt('APPLIED') ?? target.lastStepAt) : null
    }
  ]

  if (steps.length === 0) {
    return (
      <p className="py-1 text-sm" style={{ color: theme.text.opacity }}>
        Sem trilha ainda — aguardando o dispositivo reportar as etapas.
      </p>
    )
  }

  return (
    <div>
      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {milestones.map((milestone) => (
          <div
            key={milestone.label}
            className="rounded-lg border p-2"
            style={{ borderColor: theme.border.secondary }}
          >
            <div
              className="text-xs font-semibold tracking-wide uppercase"
              style={{ color: theme.text.opacity }}
            >
              {milestone.label}
            </div>
            <div className="mt-0.5 text-sm font-semibold">
              {fmt(milestone.at)}
            </div>
          </div>
        ))}
      </div>

      <StepsTimeline
        steps={steps.map((step) => {
          const meta = stepMetaFor(step.step)
          const percent = step.args?.percent
          const message = step.args?.reason ?? null
          const showPercent = typeof percent === 'number'

          return {
            Icon: meta.Icon,
            color: toneColor(meta.tone),
            datetime: dayjs(step.at).format('HH:mm:ss'),
            step: meta.label,
            description: (showPercent || message) && (
              <>
                {showPercent && (
                  <div className="max-w-55">
                    <ProgressBar
                      value={percent ?? 0}
                      status={meta.tone}
                      animated={(percent ?? 0) < 100}
                      height={7}
                    />
                    <span>{percent}%</span>
                  </div>
                )}
                {message && (
                  <div
                    className="break-words"
                    style={{
                      color: theme.text.error ?? theme.decoration.main
                    }}
                  >
                    {message}
                  </div>
                )}
              </>
            )
          }
        })}
      />
    </div>
  )
}

export { StepTimeline }
