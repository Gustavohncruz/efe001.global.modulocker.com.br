import type { FC } from 'react'
import { IconBan, IconDownload, IconSend, IconTrash } from '@tabler/icons-react'
import { RefreshButton, StatusBadge } from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'
import {
  RESIDENT_IMPORT_PLAN_STATUS,
  type IResidentImportPlan
} from '../../types'
import { formatDateTime } from '../../helpers'
import { plural } from '../helpers/plan-rows'

interface PlanToolbarProps {
  plan: IResidentImportPlan
  sendLabel: string
  showSend: boolean
  sendDisabled: boolean
  sendBlockedReason?: string
  refreshing: boolean
  nextRefreshAt?: number
  downloading: boolean
  discardable: boolean
  discarding: boolean
  cancelable: boolean
  onRefresh: () => void
  onSend: () => void
  onDownload: () => void
  onDiscard: () => void
  onCancel: () => void
}

const PlanToolbar: FC<PlanToolbarProps> = ({
  plan,
  sendLabel,
  showSend,
  sendDisabled,
  sendBlockedReason,
  refreshing,
  nextRefreshAt,
  downloading,
  discardable,
  discarding,
  cancelable,
  onRefresh,
  onSend,
  onDownload,
  onDiscard,
  onCancel
}) => {
  const { theme } = useTheme()

  const meta = [
    plan.report?.total !== undefined &&
      plural(plan.report.total, 'linha', 'linhas'),
    formatDateTime(plan.createdAt)
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
      <div
        className="flex min-w-0 items-center gap-1 text-sm"
        style={{ color: theme.text.opacity }}
      >
        {plan.code && (
          <span className="shrink-0 font-mono">{`${plan.code} · `}</span>
        )}
        <span className="truncate" title={plan.filename}>
          {plan.filename}
        </span>
        <span className="shrink-0">{` · ${meta}`}</span>
      </div>

      <div className="flex flex-col items-start gap-1 md:items-end">
        <div className="flex flex-wrap items-center gap-2">
          <RefreshButton
            onClick={onRefresh}
            loading={refreshing}
            nextRefreshAt={nextRefreshAt}
          />

          {showSend && (
            <Button
              label={sendLabel}
              icon={<IconSend size={16} />}
              disabled={sendDisabled}
              onClick={onSend}
            />
          )}

          {plan.file?.available && (
            <Button
              label="Baixar planilha"
              variant="outline"
              icon={<IconDownload size={16} />}
              disabled={downloading}
              onClick={onDownload}
            />
          )}

          {discardable && (
            <Button
              label="Rejeitar importação"
              variant="outline"
              icon={<IconTrash size={16} />}
              disabled={discarding}
              onClick={onDiscard}
            />
          )}

          {plan.status === RESIDENT_IMPORT_PLAN_STATUS.Canceled && (
            <StatusBadge tone="default" icon={<IconBan size={14} />}>
              Importação cancelada
            </StatusBadge>
          )}

          {cancelable && (
            <Button
              label="Cancelar importação"
              variant="outline"
              icon={<IconBan size={16} />}
              onClick={onCancel}
            />
          )}
        </div>

        {showSend && sendBlockedReason && (
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {sendBlockedReason}
          </span>
        )}
      </div>
    </div>
  )
}

export { PlanToolbar }
