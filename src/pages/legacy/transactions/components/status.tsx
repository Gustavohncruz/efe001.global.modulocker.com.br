import type { FC } from 'react'
import { IconCircleFilled } from '@tabler/icons-react'
import { Tooltip } from '@/components/common'
import { useTheme, withAlpha } from '@/theme'
import type { ILegacyTransactionState } from '../../types'

type StatusTone = 'primary' | 'success' | 'warning' | 'error' | 'muted'

interface StatusConfig {
  label: string
  tone: StatusTone
}

const STATUS_MAP: Record<string, StatusConfig> = {
  WAITING_PICKUP: { label: 'Aguard. retirada', tone: 'warning' },
  EXPIRED: { label: 'Expirada', tone: 'error' },
  PICKED: { label: 'Retir. porta ab.', tone: 'success' },
  FINISHED: { label: 'Retirada', tone: 'success' },
  COLLECTED: { label: 'Coletada', tone: 'success' },
  CANCELED: { label: 'Cancelada', tone: 'error' },
  EXCEPTION_DOOR_LEFT_OPEN: { label: 'Aguard. fechamento', tone: 'warning' }
}

interface StatusProps {
  status: string | null
  legacyState: ILegacyTransactionState | null
}

/**
 * @param status estado no vocabulário da tela
 * @param legacyState par código/nome do Delphi, mostrado na dica — o rótulo
 * agrupa estados distintos (cancelada pelo app e pelo backoffice viram o mesmo)
 * e é o número que o suporte pergunta ao telefone
 */
const Status: FC<StatusProps> = ({ status, legacyState }) => {
  const { theme } = useTheme()

  const config = status ? STATUS_MAP[status] : undefined

  const toneColor: Record<StatusTone, string> = {
    primary: theme.decoration.main,
    success: theme.text.success ?? theme.decoration.main,
    warning: theme.text.warning ?? theme.decoration.main,
    error: theme.text.error ?? theme.decoration.main,
    muted: theme.text.opacity ?? theme.text.primary
  }

  const color = toneColor[config?.tone ?? 'muted']

  const badge = (
    <span
      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium"
      style={{
        color,
        borderColor: color,
        backgroundColor: withAlpha(color, 0.12)
      }}
    >
      <IconCircleFilled size={8} />
      {config?.label ?? '-'}
    </span>
  )

  if (!legacyState) return badge

  return (
    <Tooltip text={`${(legacyState.name ?? '-').replace(/_/g, ' ')}`}>
      {badge}
    </Tooltip>
  )
}

export { Status }
