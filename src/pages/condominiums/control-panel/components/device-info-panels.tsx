import { type FC, useState } from 'react'
import {
  IconBolt,
  IconBrandAndroid,
  IconCamera,
  IconClock,
  IconCpu,
  IconInfoCircle,
  IconTemperature,
  type TablerIcon
} from '@tabler/icons-react'
import { KeyValueGrid } from '@/components/common'
import { useTheme } from '@/theme'
import type { IDeviceInfoSection, IGetDevicesResponse } from '../types'

type SectionId =
  | 'android'
  | 'camera'
  | 'clock'
  | 'info'
  | 'controller'
  | 'power'
  | 'temperature'

const SECTIONS: { id: SectionId; label: string; Icon: TablerIcon }[] = [
  { id: 'android', label: 'Android', Icon: IconBrandAndroid },
  { id: 'camera', label: 'Câmera', Icon: IconCamera },
  { id: 'clock', label: 'Relógio', Icon: IconClock },
  { id: 'info', label: 'Informações', Icon: IconInfoCircle },
  { id: 'controller', label: 'Controlador', Icon: IconCpu },
  { id: 'power', label: 'Energia', Icon: IconBolt },
  { id: 'temperature', label: 'Temperatura', Icon: IconTemperature }
]

interface DeviceInfoPanelsProps {
  status?: IGetDevicesResponse
}

/**
 * Painéis de informação do dispositivo: uma fileira de botões (Android, Câmera,
 * Relógio, etc.) que, ao serem clicados, abrem um accordion com o mostrador de
 * chave/valor da seção correspondente. Apenas uma seção fica aberta por vez.
 */
const DeviceInfoPanels: FC<DeviceInfoPanelsProps> = ({ status }) => {
  const { theme } = useTheme()
  const [active, setActive] = useState<SectionId | null>(null)

  const payload = status?.payload
  if (!payload) return null

  const activeData = active
    ? (payload[active] as IDeviceInfoSection | undefined)
    : undefined

  return (
    <div
      className="flex flex-col gap-4 rounded-xl border p-4"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex items-center gap-2">
        <IconInfoCircle size={22} style={{ color: theme.decoration.main }} />
        <span
          className="text-base font-semibold"
          style={{ color: theme.text.primary }}
        >
          Informações do Dispositivo
        </span>
      </div>

      {/* Botões das seções */}
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map(({ id, label, Icon }) => {
          const selected = active === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActive((prev) => (prev === id ? null : id))}
              className="flex w-[86px] cursor-pointer flex-col items-center gap-1 rounded-lg border p-1 transition-colors"
              style={{
                borderColor: selected
                  ? theme.decoration.main
                  : theme.border.secondary,
                backgroundColor: selected
                  ? theme.decoration.opacity
                  : theme.background.primary,
                color: selected ? theme.decoration.main : theme.text.primary
              }}
            >
              <Icon size={20} />
              <span className="text-xs font-medium">{label}</span>
            </button>
          )
        })}
      </div>

      {/* Accordion: mostrador da seção ativa */}
      <div
        className="grid transition-[grid-template-rows] duration-300 ease-in-out"
        style={{ gridTemplateRows: active ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <div
            className="transition-opacity duration-300 ease-in-out"
            style={{ opacity: active ? 1 : 0 }}
          >
            {activeData && <KeyValueGrid data={activeData} />}
          </div>
        </div>
      </div>
    </div>
  )
}

export { DeviceInfoPanels }
