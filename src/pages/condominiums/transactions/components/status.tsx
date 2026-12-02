import type { FC } from 'react'
import { IconCircleFilled } from '@tabler/icons-react'
import { useTheme, withAlpha } from '@/theme'

type StatusTone = 'primary' | 'success' | 'warning' | 'error' | 'muted'

interface StatusConfig {
  label: string
  tone: StatusTone
}

/** Estados da encomenda → rótulo (pt-BR) e tom de cor. */
const STATUS_MAP: Record<string, StatusConfig> = {
  JUST_CREATED: { label: 'Criada', tone: 'primary' },
  EXCEPTION_ON_DOOR_OPEN: { label: 'Falha abertura', tone: 'error' },
  EXCEPTION_DOOR_LEFT_OPEN: { label: 'Aguard. fechamento', tone: 'warning' },
  EXCEPTION_TAMPERED: { label: 'Violação', tone: 'error' },
  WAITING_PICKUP: { label: 'Aguard. retirada', tone: 'warning' },
  PICKED: { label: 'Retir. porta ab.', tone: 'success' },
  COLLECTED: { label: 'Coletada', tone: 'success' },
  CANCELED: { label: 'Cancelada', tone: 'error' },
  FINISHED: { label: 'Retirada', tone: 'success' },
  EXPIRED: { label: 'Expirada', tone: 'error' },
}

interface StatusProps {
  status: string
}

const Status: FC<StatusProps> = ({ status }) => {
  const { theme } = useTheme()

  const config = STATUS_MAP[status] ?? STATUS_MAP.JUST_CREATED

  const toneColor: Record<StatusTone, string> = {
    primary: theme.decoration.main,
    success: theme.text.success ?? theme.decoration.main,
    warning: theme.text.warning ?? theme.decoration.main,
    error: theme.text.error ?? theme.decoration.main,
    muted: theme.text.opacity ?? theme.text.primary,
  }

  const color = toneColor[config.tone]

  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium"
      style={{ color, borderColor: color, backgroundColor: withAlpha(color, 0.12) }}
    >
      <IconCircleFilled size={8} />
      {config.label}
    </span>
  )
}

export { Status }
