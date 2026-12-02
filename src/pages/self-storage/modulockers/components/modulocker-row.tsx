import type { ReactNode } from 'react'
import {
  IconWifi,
  IconWifiOff,
  IconCreditCard,
  IconCreditCardOff
} from '@tabler/icons-react'
import { CodeValue, TdItem, Tooltip } from '@/components/common'
import { Checkbox } from '@/components/form'
import { useTheme } from '@/theme'
import {
  formatBoxDistribution,
  formatConnection,
  formatModulockerStatus
} from '../transformers'
import type { IModulockerResponse } from '../../types'

interface ModulockerRowOptions {
  selectedItems: string[]
  onSelectItem: (id: string) => void
}

const Divider = () => {
  const { theme } = useTheme()
  return (
    <div className="col-span-12 mt-2.5 mb-0.5">
      <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
    </div>
  )
}

interface StatusBadgeProps {
  active: boolean
  activeIcon: ReactNode
  inactiveIcon: ReactNode
  label: string
}

const StatusBadge = ({
  active,
  activeIcon,
  inactiveIcon,
  label
}: StatusBadgeProps) => {
  const { theme } = useTheme()
  const color = active ? theme.text.success : theme.text.error
  return (
    <span
      className="inline-flex py-0.5 px-2 items-center gap-1 justify-center rounded-md border text-[0.65rem] font-medium"
      style={{ borderColor: color, color }}
    >
      {active ? activeIcon : inactiveIcon}
      {label}
    </span>
  )
}

interface ModulockerRowProps {
  modulocker: IModulockerResponse
  options?: ModulockerRowOptions
}

const ModulockerRow = ({ modulocker, options }: ModulockerRowProps) => {
  return (
    <div className="flex items-center gap-3">
      {options && (
        <div className="flex-none">
          <Tooltip text="Selecionar" direction="right">
            <Checkbox
              checked={options.selectedItems.includes(modulocker.id)}
              onCheck={() => options.onSelectItem(modulocker.id)}
            />
          </Tooltip>
        </div>
      )}
      <div className="grid grid-cols-12 gap-2 items-center flex-1">
        <TdItem
          attribute="Modulocker"
          value={modulocker.description}
          colProps="col-span-12 md:col-span-6 lg:col-span-9"
        />
        <TdItem
          attribute="Número de Série"
          value={modulocker.serialNumber}
          colProps="col-span-12 md:col-span-6 lg:col-span-3 code"
        />

        <Divider />

        <TdItem
          attribute="Configuração"
          value={formatBoxDistribution(modulocker.modules)}
          colProps="col-span-8 md:col-span-4"
        />
        <TdItem
          attribute="Modelo"
          value={modulocker.code || '-'}
          colProps="col-span-4 md:col-span-3"
        />
        <TdItem
          attribute="DraftSettings Code"
          value={
            <CodeValue valueType="password">
              {modulocker?.draftSettings?.code ?? '-'}
            </CodeValue>
          }
          colProps="col-span-8 md:col-span-4"
        />
        <TdItem
          attribute="Status"
          value={formatModulockerStatus(modulocker.state)}
          colProps="col-span-4 md:col-span-1"
        />

        <Divider />

        <div className="col-span-12 flex gap-2">
          <StatusBadge
            active={modulocker.online}
            activeIcon={<IconWifi size={12} />}
            inactiveIcon={<IconWifiOff size={12} />}
            label={formatConnection(modulocker.online)}
          />
          <StatusBadge
            active={modulocker.useElginPayment}
            activeIcon={<IconCreditCard size={12} />}
            inactiveIcon={<IconCreditCardOff size={12} />}
            label="TEF"
          />
        </div>
      </div>
    </div>
  )
}

export { ModulockerRow }
export type { ModulockerRowOptions }
