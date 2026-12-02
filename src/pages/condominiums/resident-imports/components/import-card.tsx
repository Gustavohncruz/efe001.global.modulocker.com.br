import type { FC, ReactNode } from 'react'
import dayjs from 'dayjs'
import {
  IconAlertTriangle,
  IconArchive,
  IconBuildingCommunity,
  IconCalendar,
  IconCircleCheck,
  IconFileSpreadsheet,
  IconMessage,
  IconProgress,
  IconRefresh,
  IconSend,
  IconTable,
  IconUserPlus
} from '@tabler/icons-react'
import {
  EntityCard,
  EntityCardPanel,
  InfoBanner,
  ProgressBar,
  StatusBadge,
  type EntityCardPanelRow,
  type ProgressSegment,
  type StatTone
} from '@/components/common'
import { useTheme, type Theme } from '@/theme'
import type { IImportFeedItem } from '../../types'
import { RESIDENT_IMPORT_STAGE } from '../../types'
import {
  PLAN_CODE_LABEL,
  STAGE_HINT,
  STAGE_LABEL,
  STAGE_TONE,
  toneColor,
  type StageTone
} from '../constants'
import { relativeTime } from '../helpers/relative-time'
import { structureVerdict } from '../helpers/structure-verdict'

interface ImportCardProps {
  data: IImportFeedItem
  onOpen: (data: IImportFeedItem) => void
}

interface ImportPanel {
  title: string
  icon: ReactNode
  rows: EntityCardPanelRow[]
}

interface ImportProgressView {
  label: string
  done: number
  total: number
  segments: ProgressSegment[]
  animated?: boolean
}

const TONE_ICON = {
  success: IconCircleCheck,
  running: IconProgress,
  attention: IconAlertTriangle,
  neutral: IconArchive
}

const BADGE_TONE: Record<StageTone, StatTone> = {
  success: 'success',
  running: 'primary',
  attention: 'warning',
  neutral: 'default'
}

const SILENT_STAGES: string[] = [
  RESIDENT_IMPORT_STAGE.Queued,
  RESIDENT_IMPORT_STAGE.Reading
]

const percent = (part: number, total: number) =>
  total ? Math.round((part / total) * 100) : 0

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1)

/**
 * @param color cor do número quando ele é maior que zero
 * @returns a linha do painel, com o zero apagado em `text.opacity`
 */
const row = (
  label: string,
  value: number,
  theme: Theme,
  color?: string
): EntityCardPanelRow => ({
  label,
  value,
  color: value > 0 ? color : theme.text.opacity
})

const importPanels = (data: IImportFeedItem, theme: Theme): ImportPanel[] => {
  if (SILENT_STAGES.includes(data.stage)) return []

  const { invites, progress, counts } = data

  if (invites)
    return [
      {
        title: 'Envio',
        icon: <IconSend size={14} />,
        rows: [
          row('Convites', invites.total, theme),
          row('Enviados', invites.notified, theme),
          row('Aguardando', invites.waiting, theme)
        ]
      },
      {
        title: 'Respostas',
        icon: <IconMessage size={14} />,
        rows: [
          row('Aceitos', invites.acked, theme, theme.text.success),
          row('Recusados', invites.notAcked, theme, theme.text.error),
          row('Expirados', invites.expired, theme)
        ]
      }
    ]

  const sheet: ImportPanel[] = counts
    ? [
        {
          title: 'Planilha',
          icon: <IconTable size={14} />,
          rows: [
            row('Linhas', counts.total, theme),
            row('Aprovadas', counts.approved, theme),
            row('Rejeitadas', counts.rejected, theme, theme.text.error),
            ...(counts.duplicates > 0
              ? [row('Duplicadas', counts.duplicates, theme)]
              : [])
          ]
        }
      ]
    : []

  if (!progress) return sheet

  return [
    ...sheet,
    {
      title: 'Cadastro',
      icon: <IconUserPlus size={14} />,
      rows: [
        row('Processadas', progress.processed, theme),
        row('Criadas', progress.created, theme, theme.text.success),
        row('Convidados', progress.invited, theme),
        row('Falhas', progress.failed, theme, theme.text.error)
      ]
    }
  ]
}

const importProgress = (
  data: IImportFeedItem,
  theme: Theme
): ImportProgressView | null => {
  const { invites, progress, stage } = data

  if (invites) {
    const answering = Math.max(
      0,
      invites.notified - invites.acked - invites.notAcked - invites.expired
    )

    return {
      label: 'Progresso das respostas',
      done: invites.acked + invites.notAcked,
      total: invites.total,
      segments: [
        {
          label: 'Aceitos',
          value: percent(invites.acked, invites.total),
          color: theme.text.success ?? theme.decoration.main
        },
        {
          label: 'Aguardando',
          value: percent(answering, invites.total),
          color: theme.decoration.main
        },
        {
          label: 'Recusados',
          value: percent(invites.notAcked, invites.total),
          color: theme.text.error ?? theme.decoration.main
        },
        {
          label: 'Expirados',
          value: percent(invites.expired, invites.total),
          color: theme.text.opacity ?? theme.text.primary
        }
      ]
    }
  }

  if (!progress) return null

  return {
    label: 'Progresso do cadastro',
    done: progress.processed,
    total: progress.total,
    animated: stage === RESIDENT_IMPORT_STAGE.Importing,
    segments: [
      {
        label: 'Cadastradas',
        value: percent(progress.processed - progress.failed, progress.total),
        color: theme.text.success ?? theme.decoration.main
      },
      {
        label: 'Falhas',
        value: percent(progress.failed, progress.total),
        color: theme.text.error ?? theme.decoration.main
      }
    ]
  }
}

const ImportAlert: FC<{ data: IImportFeedItem }> = ({ data }) => {
  const verdict = structureVerdict(data.structure)
  const reason = data.topReasons[0]

  if (data.errorMessage)
    return (
      <InfoBanner
        variant="error"
        appearance="soft"
        Icon={<IconAlertTriangle size={18} className="shrink-0" />}
      >
        {data.errorMessage}
      </InfoBanner>
    )

  if (verdict)
    return (
      <InfoBanner
        variant="warning"
        appearance="soft"
        Icon={<IconAlertTriangle size={18} className="shrink-0" />}
      >
        {verdict}
      </InfoBanner>
    )

  if (!reason) return null

  return (
    <InfoBanner
      variant="warning"
      appearance="soft"
      Icon={<IconAlertTriangle size={18} className="shrink-0" />}
      aside={<StatusBadge tone="warning">{reason.rows}</StatusBadge>}
    >
      {capitalize(PLAN_CODE_LABEL[reason.code] ?? reason.code)}
    </InfoBanner>
  )
}

export const ImportCard: FC<ImportCardProps> = ({ data, onOpen }) => {
  const { theme } = useTheme()

  const tone = STAGE_TONE[data.stage]
  const Icon = TONE_ICON[tone]
  const color = toneColor(tone, theme)
  const hint = STAGE_HINT[data.stage]

  const panels = importPanels(data, theme)
  const progress = importProgress(data, theme)
  const hasAlert = Boolean(
    data.errorMessage ||
    structureVerdict(data.structure) ||
    data.topReasons.length
  )

  return (
    <button
      type="button"
      onClick={() => onOpen(data)}
      className="h-full w-full min-w-0 cursor-pointer text-left"
    >
      <EntityCard
        title={
          data.code ? (
            <span className="font-mono text-lg">{data.code}</span>
          ) : (
            data.filename || '-'
          )
        }
        icon={<IconFileSpreadsheet size={22} />}
        subtitle={
          <span className="flex min-w-0 flex-col">
            {data.code && (
              <span
                className="truncate font-medium"
                style={{ color: theme.text.primary }}
                title={data.filename}
              >
                {data.filename || '-'}
              </span>
            )}
            <span
              className="inline-flex min-w-0 items-center gap-1.5 text-sm uppercase"
              style={{ color: theme.text.opacity }}
            >
              <IconBuildingCommunity size={14} className="shrink-0" />
              <span className="truncate">{data.condo.name}</span>
            </span>
          </span>
        }
        headerAction={
          <StatusBadge
            tone={BADGE_TONE[tone]}
            icon={<Icon size={14} />}
            outlined
          >
            {data.invites && data.stage === RESIDENT_IMPORT_STAGE.Importing
              ? 'Aguardando aceite'
              : STAGE_LABEL[data.stage]}
          </StatusBadge>
        }
        footer={
          <div
            className="flex flex-col gap-1 text-xs"
            style={{ color: theme.text.opacity }}
          >
            {hint && <span style={{ color }}>{hint}</span>}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <IconCalendar size={14} />
                Enviada em {dayjs(data.createdAt).format('DD/MM/YYYY HH:mm')}
              </span>
              <span
                className="inline-flex items-center gap-1.5"
                title="Última atualização"
              >
                <IconRefresh size={14} />
                {relativeTime(data.updatedAt)}
              </span>
            </div>
          </div>
        }
      >
        {(progress || panels.length > 0 || hasAlert) && (
          <div className="flex flex-col gap-4">
            {progress && (
              <ProgressBar
                label={progress.label}
                summary={`${progress.done} de ${progress.total} · ${percent(
                  progress.done,
                  progress.total
                )}%`}
                segments={progress.segments}
                animated={progress.animated}
                legend
                variant="flat"
              />
            )}

            {panels.length > 0 && (
              <div
                className={`grid gap-2 ${panels.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}
              >
                {panels.map((panel) => (
                  <EntityCardPanel
                    key={panel.title}
                    title={panel.title}
                    icon={panel.icon}
                    rows={panel.rows}
                  />
                ))}
              </div>
            )}

            {hasAlert && <ImportAlert data={data} />}
          </div>
        )}
      </EntityCard>
    </button>
  )
}
