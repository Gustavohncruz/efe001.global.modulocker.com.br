import { type FC } from 'react'
import { IconClock, IconCopy, IconInbox } from '@tabler/icons-react'
import { BottomSheet, IconButton, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import type { IEventsResponse } from '../types'
import { formatEventArgs, hasArgs } from '../services/args-formatter'
import { buildEventView } from './event-view'
import { EventFieldValue } from './event-field-value'
import { SeverityBadge } from './event-shared'

interface Props {
  event: IEventsResponse | null
  open: boolean
  onClose: () => void
  onCopy: (serial: string) => void
}

const SectionTitle: FC<{ children: string }> = ({ children }) => {
  const { theme } = useTheme()
  return (
    <span
      className="text-[11px] font-semibold tracking-wide uppercase"
      style={{ color: theme.text.opacity }}
    >
      {children}
    </span>
  )
}

const InfoRow: FC<{ label: string; value: string; mono?: boolean }> = ({
  label,
  value,
  mono
}) => {
  const { theme } = useTheme()
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm" style={{ color: theme.text.opacity }}>
        {label}
      </span>
      <span
        className={`text-right text-sm font-semibold ${mono ? 'font-mono' : ''}`}
        style={{ color: theme.text.primary }}
      >
        {value}
      </span>
    </div>
  )
}

interface EventDetailContentProps {
  event: IEventsResponse
  onCopy: (serial: string) => void
}

const EventDetailContent: FC<EventDetailContentProps> = ({ event, onCopy }) => {
  const { theme } = useTheme()

  const v = buildEventView(event)
  const fields = formatEventArgs(event.args)
  const showArgs = hasArgs(event.args)

  return (
    <div className="flex flex-col gap-5 pb-4">
      {/* Cabeçalho: ícone + severidade */}
      <div className="flex items-center justify-between gap-3">
        <span
          className="flex h-12 w-12 items-center justify-center rounded-xl"
          style={{ backgroundColor: v.sev.bg, color: v.sev.accent }}
        >
          <v.Icon size={24} />
        </span>
        <SeverityBadge sev={v.sev} />
      </div>

      {/* Identificação */}
      <div className="flex flex-col gap-2">
        <SectionTitle>Origem</SectionTitle>
        <div
          className="flex flex-col gap-2 rounded-lg border p-3"
          style={{ borderColor: theme.border.secondary }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              Serial
            </span>
            <span className="flex items-center gap-1">
              <span
                className="font-mono text-sm font-semibold"
                style={{ color: theme.text.primary }}
              >
                {v.serial}
              </span>
              <Tooltip text="Copiar serial">
                <IconButton onClick={() => onCopy(v.serial)}>
                  <IconCopy size={15} />
                </IconButton>
              </Tooltip>
            </span>
          </div>
          <InfoRow label="Condomínio" value={v.condo ?? '-'} />
          <InfoRow label="Modulocker" value={v.local ?? '-'} />
        </div>
      </div>

      {/* Datas */}
      <div className="flex flex-col gap-2">
        <SectionTitle>Datas</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Ocorrência', str: v.occStr, rel: v.occRel },
            { label: 'Recebimento', str: v.recStr, rel: v.recRel }
          ].map((d) => (
            <div
              key={d.label}
              className="flex flex-col gap-0.5 rounded-lg border p-3"
              style={{ borderColor: theme.border.secondary }}
            >
              <span
                className="flex items-center gap-1 text-[11px] uppercase"
                style={{ color: theme.text.opacity }}
              >
                <IconClock size={12} />
                {d.label}
              </span>
              <span
                className="text-sm font-semibold"
                style={{ color: theme.text.primary }}
              >
                {d.str}
              </span>
              <span
                className="text-[11px]"
                style={{ color: theme.text.opacity }}
              >
                {d.rel}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Parâmetros (args) */}
      <div className="flex flex-col gap-2">
        <SectionTitle>Parâmetros</SectionTitle>
        {showArgs ? (
          <div
            className="flex flex-col divide-y rounded-lg border"
            style={{ borderColor: theme.border.secondary }}
          >
            {fields.map((field) => (
              <div
                key={field.key}
                className="flex flex-col gap-1.5 p-3"
                style={{ borderColor: theme.border.secondary }}
              >
                <span className="text-xs" style={{ color: theme.text.opacity }}>
                  {field.label}
                </span>
                <EventFieldValue field={field} />
              </div>
            ))}
          </div>
        ) : (
          <div
            className="flex flex-col items-center gap-2 rounded-lg border p-6 text-center"
            style={{ borderColor: theme.border.secondary }}
          >
            <IconInbox size={28} style={{ color: theme.text.opacity }} />
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              Sem parâmetros adicionais
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

const EventDetailDrawer: FC<Props> = ({ event, open, onClose, onCopy }) => {
  if (!event) return null

  const v = buildEventView(event)

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      size="full"
      title={v.title}
      subtitle={v.code}
    >
      <EventDetailContent event={event} onCopy={onCopy} />
    </BottomSheet>
  )
}

export { EventDetailDrawer, EventDetailContent }
