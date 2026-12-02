import {
  IconBoxSeam,
  IconBrandAndroid,
  IconCalendar,
  IconDeviceMobile,
  IconFileDescription,
  IconLayoutGrid,
  IconPower,
  IconTemperature
} from '@tabler/icons-react'
import { StatusBadge, TdItem, Tooltip } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import type { Theme } from '@/theme'
import type { IMlsw } from '../../types'
import { templateSummary } from '../../components'
import {
  DeviceData,
  LastSeenChip,
  MlswChip,
  SyncBadges,
  VenueCell
} from './view-components'
import {
  connectionLabel,
  formatDate,
  formatDateTime,
  lifeStateLabel
} from './status'

/** Momento e IP em que o equipamento baixou a configuração, quando baixou. */
const draftLine = (mlsw: IMlsw) => {
  if (!mlsw?.draftSettingsConfirmedAt) return null

  return [
    formatDateTime(mlsw.draftSettingsConfirmedAt),
    mlsw.draftSettingsConfirmedIp
  ]
    .filter(Boolean)
    .join(' · ')
}

const customColumns = (theme: Theme) =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const mlsw = row.original as IMlsw

        const connection = connectionLabel(mlsw?.presence)
        const life = lifeStateLabel(mlsw?.state)
        const summary = templateSummary(mlsw?.template)
        const draft = draftLine(mlsw)

        return (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-12 gap-2">
              <TdItem
                attribute="Equipamento"
                value={
                  <DeviceData
                    description={mlsw?.description}
                    serialNumber={mlsw?.serialNumber}
                  />
                }
                colProps="col-span-12 md:col-span-3"
              />
              <TdItem
                attribute="Conexão"
                value={
                  <Tooltip text={connection.hint}>
                    <StatusBadge dot tone={connection.tone}>
                      {connection.label}
                    </StatusBadge>
                  </Tooltip>
                }
                colProps="col-span-6 md:col-span-3"
              />
              <TdItem
                attribute="Sincronismo"
                value={
                  <SyncBadges
                    emqxSynched={mlsw?.emqxSynched}
                    settingsSynched={mlsw?.settingsSynched}
                  />
                }
                colProps="col-span-6 md:col-span-2"
              />
              <TdItem
                attribute="Local de instalação"
                value={
                  <VenueCell
                    name={mlsw?.venue?.name}
                    since={mlsw?.venue?.arrivedAt}
                  />
                }
                colProps="col-span-12 md:col-span-4"
              />
            </div>

            <hr style={{ borderColor: theme.border.secondary, opacity: 0.5 }} />

            <div className="flex flex-wrap items-center gap-2">
              <MlswChip
                icon={<IconPower size={12} />}
                tone={life.active ? 'primary' : 'warning'}
              >
                {life.label}
              </MlswChip>
              <LastSeenChip at={mlsw?.presence?.lastSeenAt} />
              <MlswChip
                icon={<IconDeviceMobile size={12} />}
                tone={mlsw?.presence?.appVersion ? 'default' : 'muted'}
              >
                App {mlsw?.presence?.appVersion ?? '-'}
              </MlswChip>
              <MlswChip
                icon={<IconBrandAndroid size={12} />}
                tone={mlsw?.presence?.androidVersion ? 'default' : 'muted'}
              >
                Android {mlsw?.presence?.androidVersion ?? '-'}
              </MlswChip>
              <MlswChip
                icon={<IconLayoutGrid size={12} />}
                tone={summary.modules ? 'default' : 'muted'}
              >
                {summary.modules} módulos
              </MlswChip>
              <MlswChip
                icon={<IconBoxSeam size={12} />}
                tone={summary.boxes ? 'default' : 'muted'}
              >
                {summary.boxes} boxes
              </MlswChip>
              <MlswChip
                icon={<IconTemperature size={12} />}
                tone={summary.thermal ? 'primary' : 'muted'}
              >
                {summary.thermal} térmicos
              </MlswChip>
              <MlswChip icon={<IconCalendar size={12} />}>
                Cadastrado {formatDate(mlsw?.createdAt)}
              </MlswChip>
            </div>

            <div
              className="flex flex-wrap items-center gap-1 text-xs uppercase"
              style={{ color: theme.text.opacity }}
            >
              <IconFileDescription size={12} />
              Configuração baixada:
              <span className="font-medium">
                {draft ?? 'ainda não baixada pelo equipamento'}
              </span>
            </div>
          </div>
        )
      }
    }
  ])

export { customColumns }
