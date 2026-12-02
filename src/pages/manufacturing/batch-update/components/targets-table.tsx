import { IconReload } from '@tabler/icons-react'
import {
  DataTable,
  ProgressBar,
  StatusBadge,
  type DataTableColumn,
  type ProgressStatus,
  type StatTone
} from '@/components/common'
import { Button } from '@/components/form'
import { useTheme, type Theme } from '@/theme'
import type { ICampaignTarget } from '../../types'
import { isTargetFailed, targetError } from './campaign-progress'
import { currentStepLabel } from './step-labels'
import { StepTimeline } from './step-timeline'

interface TargetsTableProps {
  targets: ICampaignTarget[]
  onRetrigger: (targetId: string) => void
  retriggering?: boolean
}

const statusOf = (
  target: ICampaignTarget
): { tone: StatTone; label: string } => {
  if (target.applied) return { tone: 'success', label: 'Aplicado' }
  if (isTargetFailed(target)) return { tone: 'error', label: 'Falhou' }
  return { tone: 'primary', label: 'Em andamento' }
}

const columns = (theme: Theme): DataTableColumn<ICampaignTarget>[] => [
  {
    id: 'deviceSn',
    header: 'Dispositivo',
    cell: (target) => (
      <span className="font-mono font-semibold">{target.deviceSn}</span>
    )
  },
  {
    id: 'notified',
    header: 'Notificado',
    width: 110,
    align: 'center',
    cell: (target) => (target.notified ? 'Sim' : 'Não')
  },
  {
    id: 'step',
    header: 'Etapa',
    width: 140,
    cell: (target) => {
      const { tone } = statusOf(target)
      return (
        <StatusBadge tone={tone}>
          {currentStepLabel(target.currentStep, target.notified)}
        </StatusBadge>
      )
    }
  },
  {
    id: 'progress',
    header: 'Progresso',
    width: 170,
    cell: (target) => {
      const failed = isTargetFailed(target)
      const percent = Math.max(0, Math.min(100, target.progressPercent ?? 0))
      const status: ProgressStatus = target.applied
        ? 'success'
        : failed
          ? 'error'
          : 'primary'
      return (
        <div className="flex items-center gap-2">
          <ProgressBar
            value={percent}
            status={status}
            animated={!target.applied && !failed && percent > 0}
            className="min-w-17.5 flex-1"
          />
          <span className="w-9 text-right text-xs font-semibold">
            {percent}%
          </span>
        </div>
      )
    }
  },
  {
    id: 'attempts',
    header: 'Tent.',
    width: 80,
    align: 'center',
    cell: (target) => target.attempts
  },
  {
    id: 'error',
    header: 'Erro',
    width: 220,
    cell: (target) => {
      const error = targetError(target)
      if (!error) return <span style={{ color: theme.text.opacity }}>—</span>
      return (
        <span
          className="line-clamp-2 text-xs"
          style={{ color: theme.text.error ?? theme.decoration.main }}
          title={error}
        >
          {error}
        </span>
      )
    }
  },
  {
    id: 'status',
    header: 'Status',
    width: 190,
    cell: (target) => {
      const { tone, label } = statusOf(target)
      return (
        <StatusBadge tone={tone} dot>
          {label}
        </StatusBadge>
      )
    }
  }
]

const ExpandedTarget = ({ target }: { target: ICampaignTarget }) => {
  const { theme } = useTheme()
  const stepCount = target.steps?.length ?? 0

  return (
    <div className="p-4">
      <div
        className="mb-2 text-xs font-semibold uppercase tracking-wide"
        style={{ color: theme.text.opacity }}
      >
        Trilha de etapas{stepCount ? ` (${stepCount})` : ''}
      </div>
      <StepTimeline target={target} />
    </div>
  )
}

const TargetsTable = ({
  targets,
  onRetrigger,
  retriggering
}: TargetsTableProps) => {
  const { theme } = useTheme()

  return (
    <DataTable<ICampaignTarget>
      columns={columns(theme)}
      data={targets}
      getRowKey={(target) => target.id}
      minWidth={980}
      paginated={false}
      renderExpanded={(target) => <ExpandedTarget target={target} />}
      renderRowAction={(target) => (
        <Button
          label="Reenviar"
          variant="outline"
          type="button"
          disabled={retriggering}
          icon={<IconReload size={14} />}
          onClick={() => onRetrigger(target.id)}
        />
      )}
    />
  )
}

export { TargetsTable }
