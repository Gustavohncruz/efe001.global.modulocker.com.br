import type { FC } from 'react'
import { IconAlertTriangle } from '@tabler/icons-react'
import { Tooltip } from '@/components/common'
import { useTheme } from '@/theme'

const DoorFailureWarning: FC = () => {
  const { theme } = useTheme()

  return (
    <Tooltip text="Erro na porta durante a retirada. A encomenda continua no box, aguardando retirada.">
      <span
        className="flex items-center gap-1 text-xs font-semibold"
        style={{ color: theme.text.error }}
      >
        <IconAlertTriangle size={14} />
        Falha ao abrir a porta
      </span>
    </Tooltip>
  )
}

export { DoorFailureWarning }
