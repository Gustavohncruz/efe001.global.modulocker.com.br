import { useState, type FC } from 'react'
import {
  IconAlertTriangle,
  IconAntenna,
  IconArrowsUpDown,
  IconCpu,
  IconDeviceSim,
  IconLink,
  IconMapPin,
  IconPencil,
  IconPlugConnected,
  IconRouter,
  IconSettings,
  IconWifi
} from '@tabler/icons-react'
import { useTheme } from '@/theme'
import {
  Chip,
  EntityCard,
  EntityCardRow,
  IconButton,
  StatusBadge,
  Tooltip
} from '@/components/common'
import type { IInstallationSite, IModem } from '../../types'
import { ModemContextMenu } from './context-menu'
import { ModalLinkSite } from './modal-link-site'
import { SiteThumb } from './site-thumb'
import {
  connectionLabel,
  emqxLabel,
  formatBytes,
  formatDateTime,
  relativeFromNow,
  settingsLabel
} from './status'
import { MobileSignal, Stacked } from './view-components'

const FOOTER_CHIP = 'w-full min-w-0 justify-center'

const VALUE_STACK = 'flex flex-col items-end text-right'

interface ModemCardProps {
  data: IModem
  site?: IInstallationSite
  refetch: () => void
}

/**
 * @param data o modem da listagem
 * @param site o local de instalação dele; ausente enquanto não foi vinculado
 * @param refetch recarrega a listagem depois de trocar a instalação
 */
const ModemCard: FC<ModemCardProps> = ({ data, site, refetch }) => {
  const { theme } = useTheme()

  const [linking, setLinking] = useState(false)

  const connection = connectionLabel(data.presence)
  const emqx = emqxLabel(data.emqxSynched)
  const settings = settingsLabel(data.settingsSynched)

  return (
    <EntityCard
      title={
        <span
          className="font-mono normal-case"
          title={data.serialNumber ?? undefined}
        >
          {data.serialNumber || '-'}
        </span>
      }
      icon={<IconRouter size={22} />}
      subtitle={
        <div
          className="truncate text-xs"
          style={{ color: theme.text.secondary }}
          title={data.description ?? undefined}
        >
          {data.description || data.lanMac || '-'}
        </div>
      }
      headerAction={
        <div className="flex shrink-0 items-center gap-1">
          <Tooltip text={connection.hint}>
            <StatusBadge tone={connection.tone} dot>
              {connection.label}
            </StatusBadge>
          </Tooltip>
          <ModemContextMenu data={data} onLinkSite={() => setLinking(true)} />
        </div>
      }
      footer={
        <div className="flex flex-col gap-3">
          {site ? (
            <div className="relative">
              <div className="absolute top-0 right-0">
                <Tooltip text="Trocar a instalação">
                  <IconButton
                    aria-label="Trocar a instalação"
                    onClick={() => setLinking(true)}
                  >
                    <IconPencil size={16} color={theme.text.opacity} />
                  </IconButton>
                </Tooltip>
              </div>
              <SiteThumb site={site} />
            </div>
          ) : (
            <div
              className="flex items-center justify-between gap-2 rounded-lg border border-dashed px-3 py-2"
              style={{ borderColor: theme.border.secondary }}
            >
              <span
                className="inline-flex items-center gap-1.5 text-sm"
                style={{ color: theme.text.opacity }}
              >
                <IconMapPin size={16} />
                Sem instalação
              </span>
              <Tooltip text="Vincular à instalação">
                <IconButton
                  aria-label="Vincular à instalação"
                  onClick={() => setLinking(true)}
                >
                  <IconLink size={16} color={theme.text.opacity} />
                </IconButton>
              </Tooltip>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <Tooltip text={emqx.hint} className="w-full">
              <Chip
                icon={<IconPlugConnected size={12} className="shrink-0" />}
                active={emqx.synched}
                className={FOOTER_CHIP}
              >
                <span className="truncate">MQTT {emqx.label}</span>
              </Chip>
            </Tooltip>

            <Tooltip text={settings.hint} className="w-full">
              <Chip
                icon={<IconSettings size={12} className="shrink-0" />}
                active={settings.confirmed}
                className={FOOTER_CHIP}
              >
                <span className="truncate">Config. {settings.label}</span>
              </Chip>
            </Tooltip>

            <Tooltip
              text={`Firmware ${data.firmware || '-'}`}
              className="w-full"
            >
              <Chip
                icon={<IconCpu size={12} className="shrink-0" />}
                active={!!data.agentVersion}
                className={FOOTER_CHIP}
              >
                <span className="truncate">
                  Agente {data.agentVersion || '-'}
                </span>
              </Chip>
            </Tooltip>
          </div>
        </div>
      }
    >
      <EntityCardRow
        icon={<IconRouter size={18} />}
        label="Modelo"
        value={data.model || '-'}
      />

      <EntityCardRow
        icon={<IconWifi size={18} />}
        label="Wi-Fi"
        value={data.ssid || '-'}
      />

      <EntityCardRow
        className="items-start"
        icon={<IconDeviceSim size={18} />}
        label="Operadora"
        value={
          <div className={VALUE_STACK}>
            <Stacked primary={data.operator || '-'} secondary={data.apn} />
          </div>
        }
      />

      <EntityCardRow
        className="items-start"
        label="Rede móvel"
        value={
          data.mobile ? (
            <div className={VALUE_STACK}>
              <MobileSignal mobile={data.mobile} />
            </div>
          ) : (
            '-'
          )
        }
      />

      <EntityCardRow
        className="items-start"
        icon={<IconArrowsUpDown size={18} />}
        label="Consumo 30d"
        value={
          data.usage ? (
            <div className="flex items-center gap-1">
              {data.usage.resets > 0 ? (
                <Tooltip
                  text={`O aparelho reiniciou ${data.usage.resets}x no período. O contador zera no boot, e o tráfego até o desligamento não foi medido — o total é piso, não exato.`}
                >
                  <IconAlertTriangle size={14} />
                </Tooltip>
              ) : null}
              <div className={VALUE_STACK}>
                <Stacked
                  primary={formatBytes(data.usage.totalBytesWan)}
                  secondary={`↓ ${formatBytes(data.usage.rxBytesWan)}  ↑ ${formatBytes(data.usage.txBytesWan)}`}
                />
              </div>
            </div>
          ) : (
            '-'
          )
        }
      />

      <EntityCardRow
        className="items-start"
        icon={<IconAntenna size={18} />}
        label="Keepalive"
        value={
          <div className={VALUE_STACK}>
            <Stacked
              primary={relativeFromNow(data.presence?.lastKeepaliveAt)}
              secondary={
                data.presence?.lastKeepaliveAt
                  ? formatDateTime(data.presence.lastKeepaliveAt)
                  : null
              }
            />
          </div>
        }
      />

      <ModalLinkSite
        modem={data}
        open={linking}
        onClose={() => setLinking(false)}
        onSaved={refetch}
      />
    </EntityCard>
  )
}

export { ModemCard }
