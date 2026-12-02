import type { FC } from 'react'
import { IconChevronRight, IconTimeline } from '@tabler/icons-react'
import { Tooltip } from '@/components/common'
import { useTheme, withAlpha } from '@/theme'
import { MONO_FONT } from '../meta/view'
import { BridgeMap } from './bridge-map'
import type { ParkHealthDevice } from '../types'
import {
  corDaSeveridade,
  dataHora,
  desdeQuando,
  resumoPendencias,
  rotuloDoEstado,
  severidadeDoEstado
} from '../helpers'

interface DeviceTableProps {
  devices: ParkHealthDevice[]
  onOpenPanel: (serialNumber: string) => void
  onOpenPolling: (device: ParkHealthDevice) => void
}

/**
 * Tabela de dispositivos afetados (desktop).
 *
 * Não há coluna de condomínio: o ews005 guarda apenas o local da instalação.
 */
const DeviceTable: FC<DeviceTableProps> = ({
  devices,
  onOpenPanel,
  onOpenPolling
}) => {
  const { theme } = useTheme()

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left" style={{ minWidth: 900 }}>
        <thead>
          <tr style={{ color: theme.text.opacity }}>
            <th className="px-4 py-2 text-xs font-medium">Serial Number</th>
            <th className="px-4 py-2 text-xs font-medium">Local da instalação</th>
            <th className="px-4 py-2 text-xs font-medium">Status</th>
            <th className="px-4 py-2 text-xs font-medium">Bridges</th>
            <th className="px-4 py-2 text-xs font-medium">Última com.</th>
            <th className="px-4 py-2 text-xs font-medium text-right">Ação</th>
          </tr>
        </thead>

        <tbody>
          {devices.map((device) => {
            const cor = theme.text[corDaSeveridade(severidadeDoEstado(device.estado))]

            return (
              <tr
                key={device.serialNumber}
                className="border-t"
                style={{ borderColor: withAlpha(theme.border.secondary, 0.5) }}
              >
                <td className="px-4 py-2 align-middle">
                  <span className="text-xs font-medium" style={{ fontFamily: MONO_FONT, color: theme.text.primary }}>
                    {device.serialNumber}
                  </span>
                </td>

                <td className="px-4 py-2 align-middle">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[13px] font-medium whitespace-nowrap" style={{ color: theme.text.primary }}>
                      {device.description || '—'}
                    </span>
                    <span className="text-[11px] whitespace-nowrap" style={{ color: theme.text.opacity }}>
                      {resumoPendencias(device).join(' · ')}
                    </span>
                  </div>
                </td>

                <td className="px-4 py-2 align-middle">
                  <span
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full border text-[11px] font-medium"
                    style={{
                      borderColor: withAlpha(cor, 0.35),
                      backgroundColor: withAlpha(cor, 0.1),
                      color: theme.text.primary
                    }}
                  >
                    <span className="rounded-full" style={{ width: 5, height: 5, backgroundColor: cor }} />
                    {rotuloDoEstado(device.estado)}
                  </span>
                </td>

                <td className="px-4 py-2 align-middle">
                  {device.bridgesTotal ? (
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs" style={{ color: theme.text.opacity }}>
                        {device.bridgesOnline}/{device.bridgesTotal}
                      </span>
                      <BridgeMap bridges={device.bridges} />
                    </div>
                  ) : (
                    <span className="text-xs" style={{ color: theme.text.opacity }}>
                      —
                    </span>
                  )}
                </td>

                <td className="px-4 py-2 align-middle">
                  <Tooltip text={dataHora(device.statusAt)}>
                    <span
                      className="text-xs"
                      style={{
                        color: device.naoRespondeuPolling
                          ? theme.text.error
                          : theme.text.opacity
                      }}
                    >
                      {desdeQuando(device.statusAt)}
                    </span>
                  </Tooltip>
                </td>

                <td className="px-4 py-2 align-middle">
                  <div className="flex flex-row gap-1 justify-end items-center">
                    <Tooltip text="Histórico de polling">
                      <button
                        onClick={() => onOpenPolling(device)}
                        className="p-1.5 rounded-lg border-0 bg-transparent cursor-pointer"
                        style={{ color: theme.text.secondary }}
                      >
                        <IconTimeline size={18} />
                      </button>
                    </Tooltip>

                    <button
                      onClick={() => onOpenPanel(device.serialNumber)}
                      className="inline-flex items-center gap-0.5 px-2 py-1 border-0 bg-transparent cursor-pointer text-xs font-medium"
                      style={{ color: theme.text.secondary }}
                    >
                      Abrir painel
                      <IconChevronRight size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}

          {!devices.length && (
            <tr>
              <td colSpan={6} className="text-center py-10">
                <span className="text-[13px]" style={{ color: theme.text.opacity }}>
                  Nenhum dispositivo nesta condição.
                </span>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export { DeviceTable }
