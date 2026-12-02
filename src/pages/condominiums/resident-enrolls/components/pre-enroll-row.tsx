import type { FC } from 'react'
import {
  IconAlertTriangle,
  IconBan,
  IconBuildingCommunity,
  IconCircleCheck,
  IconCircleX,
  IconClock,
  IconDeviceMobile,
  IconRefresh,
  IconUsersGroup
} from '@tabler/icons-react'
import {
  Divider,
  InlineTimeline,
  StatusBadge,
  TdItem,
  type IInlineTimelineItem
} from '@/components/common'
import { formatPhone } from '@/utils'
import type { IPreEnrollSummary } from '../../types'
import { formatDateTime, inviteStateOf } from '../../helpers'
import { RESIDENT_ENROLLS_TEXTS as T } from '../constants/texts'

const responseItem = (preEnroll: IPreEnrollSummary): IInlineTimelineItem => {
  switch (preEnroll.state) {
    case 'acked':
      return {
        label: T.timeline.acked,
        value: formatDateTime(preEnroll.ackedAt),
        icon: <IconCircleCheck size={14} />,
        tone: 'success'
      }
    case 'notAcked':
      return {
        label: T.timeline.notAcked,
        value: formatDateTime(preEnroll.ackedAt),
        icon: <IconCircleX size={14} />,
        tone: 'error'
      }
    default:
      return {
        label: T.timeline.waiting,
        icon: <IconClock size={14} />,
        tone: 'warning'
      }
  }
}

const propagationItems = (
  preEnroll: IPreEnrollSummary
): IInlineTimelineItem[] => {
  if (preEnroll.state === 'notAcked') return []

  const propagationIcon = <IconRefresh size={14} />

  if (preEnroll.state === 'waiting')
    return [
      { label: T.timeline.propagation, icon: propagationIcon, active: false }
    ]

  const { sent, pending, failed, exhausted } = preEnroll.counters
  const total = sent + pending + failed + exhausted

  if (!total) return []

  const issues: IInlineTimelineItem[] = [
    {
      label: T.sync.pending,
      value: pending,
      icon: <IconClock size={14} />,
      tone: 'warning'
    },
    {
      label: T.sync.failed,
      value: failed,
      icon: <IconAlertTriangle size={14} />,
      tone: 'error'
    },
    {
      label: T.sync.exhausted,
      value: exhausted,
      icon: <IconBan size={14} />,
      tone: 'error'
    }
  ]

  return [
    {
      label: T.timeline.propagated,
      value: `${sent}/${total}`,
      icon: propagationIcon,
      tone: sent === total ? 'success' : 'primary'
    },
    ...issues.filter((item) => Number(item.value) > 0)
  ]
}

const buildTimeline = (preEnroll: IPreEnrollSummary): IInlineTimelineItem[] => [
  responseItem(preEnroll),
  ...propagationItems(preEnroll)
]

interface PreEnrollRowProps {
  preEnroll: IPreEnrollSummary
}

const PreEnrollRow: FC<PreEnrollRowProps> = ({ preEnroll }) => {
  const state = inviteStateOf(preEnroll.state)
  const timeline = buildTimeline(preEnroll)

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-12 items-start gap-2">
        {preEnroll.condo && (
          <TdItem
            attribute={T.detail.condo}
            value={
              <div className="flex items-center gap-1">
                <IconBuildingCommunity size={14} />
                <span>{preEnroll.condo.name}</span>
              </div>
            }
            colProps="col-span-12 md:col-span-3"
          />
        )}
        <TdItem
          attribute={T.detail.phone}
          value={
            <div className="flex items-center gap-1">
              <IconDeviceMobile size={14} />
              <span>{formatPhone(preEnroll.phone)}</span>
            </div>
          }
          colProps="col-span-6 md:col-span-3"
        />
        <TdItem
          attribute="Moradores"
          value={
            <div className="flex items-center gap-1">
              <IconUsersGroup size={14} />
              <span>{T.list.residents(preEnroll.residentsCount)}</span>
            </div>
          }
          colProps="col-span-6 md:col-span-2"
        />
        <TdItem
          attribute="Situação"
          value={
            <StatusBadge tone={state.tone} dot>
              {state.label}
            </StatusBadge>
          }
          colProps="col-span-6 md:col-span-2"
        />
        <TdItem
          attribute={T.detail.startedAt}
          value={formatDateTime(preEnroll.startedAt)}
          colProps="col-span-6 md:col-span-2"
        />
      </div>

      <Divider />

      <InlineTimeline items={timeline} />
    </div>
  )
}

export { PreEnrollRow }
