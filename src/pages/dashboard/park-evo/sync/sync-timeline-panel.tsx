import { memo, useState, type FC } from 'react'
import dayjs from 'dayjs'
import { IconCheck, IconX } from '@tabler/icons-react'
import {
  Accordion,
  JsonViewer,
  SkeletonBlock,
  StepsTimeline
} from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'
import type {
  SyncTimelineEvent,
  SyncTimelineSource
} from '@/pages/dashboard/types'
import { useServicesGetSyncTimeline } from '../services'
import { detailJson } from './detail-json'
import { humanizeError } from './humanize'

const VISIBLE_EVENTS = 20

const MORE_EVENTS = 50

const SOURCE_LABEL: Record<string, string> = {
  ews033: 'Middleware do condomínio',
  ews006: 'Servidor de encomendas'
}

const EventDetail: FC<{ detail: unknown }> = ({ detail }) => {
  const [open, setOpen] = useState(false)

  return (
    <Accordion
      title={<span className="text-xs">Detalhe</span>}
      open={open}
      onToggle={setOpen}
    >
      {open && <JsonViewer data={detailJson(detail)} highlight copyable />}
    </Accordion>
  )
}

const EventDescription: FC<{ event: SyncTimelineEvent }> = ({ event }) => {
  const { theme } = useTheme()
  const humanized = humanizeError(event.message)
  const facts = [
    SOURCE_LABEL[event.source] ?? event.source,
    event.durationMs !== null ? `${event.durationMs} ms` : null
  ].filter(Boolean)

  return (
    <div className="flex flex-col gap-1 text-xs">
      {humanized && (
        <span
          style={{
            color: event.success ? theme.text.secondary : theme.text.error
          }}
        >
          {humanized}
        </span>
      )}
      {humanized && humanized !== event.message && (
        <span style={{ color: theme.text.opacity }}>{event.message}</span>
      )}
      <span style={{ color: theme.text.opacity }}>{facts.join(' · ')}</span>
      {event.detail !== null && event.detail !== undefined && (
        <EventDetail detail={event.detail} />
      )}
    </div>
  )
}

interface SyncTimelinePanelProps {
  source: SyncTimelineSource
  id: string
}

const TimelineSkeleton: FC = () => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-col gap-4 px-6 py-5 text-left">
      <span className="text-sm" style={{ color: theme.text.opacity }}>
        Buscando a linha do tempo da sincronização…
      </span>
      {[0, 1, 2].map((step) => (
        <div key={step} className="flex animate-pulse gap-3">
          <SkeletonBlock className="mt-0.5 size-4 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex justify-between gap-4">
              <SkeletonBlock className="h-3.5 w-48" />
              <SkeletonBlock className="h-3 w-32" />
            </div>
            <SkeletonBlock className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  )
}

const SyncTimelinePanelContent: FC<SyncTimelinePanelProps> = ({
  source,
  id
}) => {
  const { theme } = useTheme()
  const [visibleCount, setVisibleCount] = useState(VISIBLE_EVENTS)
  const { timelineEvents, loadingTimeline, errorTimeline } =
    useServicesGetSyncTimeline(source, id)

  if (loadingTimeline) return <TimelineSkeleton />

  const notice = errorTimeline
    ? 'Não foi possível carregar a linha do tempo.'
    : !timelineEvents.length
      ? 'Nenhum evento registrado para este item.'
      : null

  if (notice) {
    return (
      <div
        className="px-6 py-5 text-left text-sm"
        style={{ color: theme.text.opacity }}
      >
        {notice}
      </div>
    )
  }

  const hidden = Math.max(0, timelineEvents.length - visibleCount)
  const visible = timelineEvents.slice(hidden)

  return (
    <div className="flex flex-col gap-3 px-6 py-5 text-left">
      {hidden > 0 && (
        <div>
          <Button
            label={`Mostrar ${Math.min(hidden, MORE_EVENTS)} de ${hidden} eventos anteriores`}
            size="sm"
            variant="outline"
            onClick={() => setVisibleCount((count) => count + MORE_EVENTS)}
          />
        </div>
      )}
      <StepsTimeline
        iconVariant="plain"
        steps={visible.map((event) => ({
          step: event.title,
          datetime: dayjs(event.at).format('DD/MM/YYYY HH:mm:ss'),
          color: event.success ? theme.text.success : theme.text.error,
          Icon: event.success ? IconCheck : IconX,
          description: <EventDescription event={event} />
        }))}
      />
    </div>
  )
}

export const SyncTimelinePanel = memo(SyncTimelinePanelContent)
