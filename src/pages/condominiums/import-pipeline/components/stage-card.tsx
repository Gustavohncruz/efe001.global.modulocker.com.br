import type { FC, ReactNode } from 'react'
import { Accordion, ProgressBar, StatusBadge } from '@/components/common'
import type { StatTone } from '@/components/common'
import { useTheme } from '@/theme'
import type { IStageSummary, StageState } from '../stages'
import { STAGE_STATE } from '../stages'

interface StageCardProps {
  /** A posição na ordem da aplicação — a etapa 3 só roda depois da 2 */
  order: number
  stage: IStageSummary
  state: StageState
  /** Quantos registros esperam o operador nesta etapa */
  problems: number
  /** Depois do `confirm` o problema é o destino recusando; antes, a curadoria */
  confirmed: boolean
  expanded?: boolean
  onToggle?: (expanded: boolean) => void
  children?: ReactNode
}

const STAGE_STATE_LABEL: Record<StageState, string> = {
  [STAGE_STATE.Done]: 'Concluída',
  [STAGE_STATE.Paused]: 'Parada aqui',
  [STAGE_STATE.Running]: 'Importando',
  [STAGE_STATE.Queued]: 'Na fila',
  [STAGE_STATE.Dismissed]: 'Tudo descartado'
}

const STAGE_STATE_TONE: Record<StageState, StatTone> = {
  [STAGE_STATE.Done]: 'success',
  [STAGE_STATE.Paused]: 'error',
  [STAGE_STATE.Running]: 'primary',
  [STAGE_STATE.Queued]: 'default',
  [STAGE_STATE.Dismissed]: 'default'
}

const StageCard: FC<StageCardProps> = ({
  order,
  stage,
  state,
  problems,
  confirmed,
  expanded,
  onToggle,
  children
}) => {
  const { theme } = useTheme()
  const { def } = stage
  const tone = STAGE_STATE_TONE[state]

  const total = Math.max(stage.items - stage.dismissed, 0)
  const percent = total > 0 ? (stage.applied / total) * 100 : 0

  const toneColor: Record<StatTone, string> = {
    default: theme.text.opacity ?? theme.text.primary,
    primary: theme.decoration.main,
    success: theme.text.success ?? theme.decoration.main,
    warning: theme.text.warning ?? theme.decoration.main,
    error: theme.text.error ?? theme.decoration.main
  }

  const title = (
    <div className="flex w-full flex-wrap items-center gap-4">
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        style={{
          backgroundColor: theme.decoration.opacity,
          color: toneColor[tone]
        }}
      >
        <def.Icon size={20} />
      </div>

      <div className="min-w-[180px] flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="text-xs font-semibold tabular-nums"
            style={{ color: theme.text.opacity }}
          >
            {`${order}.`}
          </span>
          <span
            className="text-sm font-semibold"
            style={{ color: theme.text.primary }}
          >
            {def.label}
          </span>
          <StatusBadge dot tone={tone}>
            {STAGE_STATE_LABEL[state]}
          </StatusBadge>
          {problems > 0 && (
            <StatusBadge tone="error">
              {`${problems.toLocaleString('pt-BR')} ${
                confirmed ? 'para reaplicar' : 'para resolver'
              }`}
            </StatusBadge>
          )}
        </div>

        <div className="mt-2 flex items-center gap-3">
          <ProgressBar
            value={percent}
            status={tone}
            height={7}
            className="flex-1"
          />
          <span
            className="min-w-[42px] text-right text-xs font-semibold tabular-nums"
            style={{ color: toneColor[tone] }}
          >
            {`${Math.round(percent)}%`}
          </span>
        </div>

        <div className="mt-1.5 flex flex-wrap gap-3">
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {`${stage.applied.toLocaleString('pt-BR')} de ${total.toLocaleString(
              'pt-BR'
            )} importados`}
          </span>
          {stage.dismissed > 0 && (
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {`${stage.dismissed.toLocaleString('pt-BR')} descartados`}
            </span>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <Accordion title={title} open={expanded} onToggle={onToggle}>
      {children}
    </Accordion>
  )
}

export { StageCard }
