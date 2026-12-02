import { Fragment, type FC } from 'react'
import {
  IconLock,
  IconLockOpen,
  IconWifi,
  IconWifiOff
} from '@tabler/icons-react'
import { StatusBadge, TdItem } from '@/components/common'
import { useTheme } from '@/theme'
import type { IVoltsCampaignDevice } from '../../types'

interface CampaignDevicesProps {
  devices: IVoltsCampaignDevice[]
}

const CampaignDevices: FC<CampaignDevicesProps> = ({ devices }) => {
  const { theme } = useTheme()

  if (!devices.length) {
    return (
      <div className="text-sm italic" style={{ color: theme.text.secondary }}>
        Nenhum dispositivo vinculado.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {devices.map((device, idx) => (
        <Fragment key={device.deviceId ?? idx}>
          <div className="grid grid-cols-12 gap-2">
            {device.description && (
              <TdItem
                attribute="Descrição"
                value={device.description}
                colProps="col-span-12"
              />
            )}
            <TdItem
              attribute="Número de Série"
              value={device.serialNumber ?? '-'}
              colProps="col-span-6 md:col-span-3 code"
            />
            <TdItem
              attribute="Mídia"
              value={
                <StatusBadge
                  tone={device.midiaSynched ? 'success' : 'error'}
                  dot
                >
                  {device.midiaSynched ? 'Sincronizada' : 'Não Sincronizada'}
                </StatusBadge>
              }
              colProps="col-span-6 md:col-span-3"
            />
            <TdItem
              attribute="Status"
              value={
                <StatusBadge
                  tone={device.disabled ? 'error' : 'success'}
                  icon={
                    device.disabled ? (
                      <IconLock size={12} />
                    ) : (
                      <IconLockOpen size={12} />
                    )
                  }
                >
                  {device.disabled ? 'Bloqueado' : 'Desbloqueado'}
                </StatusBadge>
              }
              colProps="col-span-6 md:col-span-3"
            />
            <TdItem
              attribute="Conexão"
              value={
                <StatusBadge
                  tone={device.isAlive ? 'success' : 'error'}
                  icon={
                    device.isAlive ? (
                      <IconWifi size={12} />
                    ) : (
                      <IconWifiOff size={12} />
                    )
                  }
                >
                  {device.isAlive ? 'Conectado' : 'Desconectado'}
                </StatusBadge>
              }
              colProps="col-span-6 md:col-span-3"
            />
          </div>
          {idx !== devices.length - 1 && (
            <hr style={{ borderColor: theme.border.secondary, opacity: 0.5 }} />
          )}
        </Fragment>
      ))}
    </div>
  )
}

export { CampaignDevices }
