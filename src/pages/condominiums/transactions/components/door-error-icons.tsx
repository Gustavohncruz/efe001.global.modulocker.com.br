import type { FC } from 'react'
import { IconPackageExport, IconPackageImport } from '@tabler/icons-react'
import { Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import type { ITransactionsResponse } from '../../types'

// Falhas de abertura da porta que a encomenda já teve. `value` é o valor do
// filtro `doorError` do backend; `flag`, a marca correspondente na listagem.
export const DOOR_ERRORS = [
  {
    value: 'DELIVERY',
    flag: 'doorErrorOnDelivery',
    label: 'Falha na entrega',
    tooltip: 'Falha ao abrir a porta na entrega',
    Icon: IconPackageImport
  },
  {
    value: 'PICKUP',
    flag: 'doorErrorOnPickup',
    label: 'Falha na retirada',
    tooltip: 'Falha ao abrir a porta na retirada',
    Icon: IconPackageExport
  }
] as const

interface DoorErrorIconsProps {
  transaction: Pick<
    ITransactionsResponse,
    'doorErrorOnDelivery' | 'doorErrorOnPickup'
  >
}

const DoorErrorIcons: FC<DoorErrorIconsProps> = ({ transaction }) => {
  const { theme } = useTheme()

  return (
    <>
      {DOOR_ERRORS.filter(({ flag }) => transaction[flag]).map(
        ({ value, tooltip, Icon }) => (
          <Tooltip key={value} text={tooltip}>
            <span
              aria-label={tooltip}
              className="flex items-center"
              style={{ color: theme.text.error }}
            >
              <Icon size={16} />
            </span>
          </Tooltip>
        )
      )}
    </>
  )
}

export { DoorErrorIcons }
