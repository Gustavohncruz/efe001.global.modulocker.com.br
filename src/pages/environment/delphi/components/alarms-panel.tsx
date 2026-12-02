import type { FC } from 'react'
import { IconBellRinging } from '@tabler/icons-react'
import { EmptyState, StatusBadge } from '@/components/common'
import type { DelphiAlarm } from '@/pages/environment/types'
import { useTheme, type Theme } from '@/theme'
import {
  SEVERITY_LABELS,
  SEVERITY_TONES,
  formatDateTime,
  serviceLabel,
  sortAlarms
} from '../helpers'

const accentOf = (theme: Theme, alarm: DelphiAlarm) =>
  alarm.severity === 'critical'
    ? theme.text.error
    : alarm.severity === 'warning'
      ? theme.text.warning
      : theme.border.secondary

const notifyText = (alarm: DelphiAlarm) =>
  alarm.notifiedAt
    ? `Backoffice Devops avisado às ${formatDateTime(alarm.notifiedAt)}`
    : alarm.notifyError
      ? `Aviso não enviado: ${alarm.notifyError}`
      : 'Avisando o Backoffice Devops'

interface AlarmsPanelProps {
  alarms: DelphiAlarm[]
}

const AlarmsPanel: FC<AlarmsPanelProps> = ({ alarms }) => {
  const { theme } = useTheme()

  if (!alarms.length)
    return (
      <EmptyState message="Nenhum alarme aberto: serviços rodando e respondendo." />
    )

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
      {sortAlarms(alarms).map((alarm) => (
        <article
          key={alarm.id}
          className="flex flex-col gap-2 rounded-[13px] border p-3 pl-2.5 text-left"
          style={{
            backgroundColor: theme.background.secondary,
            borderColor: theme.border.secondary,
            borderLeft: `3px solid ${accentOf(theme, alarm)}`
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <StatusBadge tone={SEVERITY_TONES[alarm.severity]}>
              {SEVERITY_LABELS[alarm.severity]}
            </StatusBadge>
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              desde {formatDateTime(alarm.openedAt)}
            </span>
          </div>
          <strong className="text-sm leading-snug">{alarm.title}</strong>
          {alarm.serviceName && (
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {serviceLabel(alarm.serviceName)}
            </span>
          )}
          <span className="text-[13px] leading-relaxed">{alarm.evidence}</span>
          {alarm.needsRestart && (
            <span
              className="flex items-center gap-1.5 text-xs"
              style={{
                color: alarm.notifyError ? theme.text.error : theme.text.opacity
              }}
            >
              <IconBellRinging size={14} />
              {notifyText(alarm)}
            </span>
          )}
        </article>
      ))}
    </div>
  )
}

export { AlarmsPanel }
