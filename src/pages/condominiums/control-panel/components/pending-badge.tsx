import type { FC, ReactNode } from 'react'
import {
  IconAlertCircle,
  IconClockHour4,
  IconHelpCircle
} from '@tabler/icons-react'
import { StatusBadge, Tooltip, type StatTone } from '@/components/common'
import { useTheme } from '@/theme'
import type { IPendingOperation, PendingPhase } from '../types'

interface PhaseCopy {
  label: string
  mobileLabel?: string
  tone: StatTone
  icon: ReactNode
  tooltip: string
}

const Spinner = () => (
  <span
    aria-hidden
    className="h-3 w-3 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
  />
)

const PHASE_COPY: Record<PendingPhase, PhaseCopy> = {
  running: {
    label: 'Executando',
    tone: 'primary',
    icon: <Spinner />,
    tooltip: 'Enviando o comando ao dispositivo'
  },
  pending: {
    label: 'Pendente de confirmação',
    mobileLabel: 'Pendente',
    tone: 'warning',
    icon: <IconClockHour4 size={14} />,
    tooltip:
      'O dispositivo aceitou o comando; aguardando uma leitura de status com o novo estado'
  },
  failed: {
    label: 'Falhou',
    tone: 'error',
    icon: <IconAlertCircle size={14} />,
    tooltip: 'O comando não foi executado neste box'
  },
  unconfirmed: {
    label: 'Sem confirmação',
    mobileLabel: 'Sem confirm.',
    tone: 'default',
    icon: <IconHelpCircle size={14} />,
    tooltip: 'Nenhuma leitura de status confirmou o novo estado a tempo'
  }
}

// Dica exibida abaixo do selo quando a leitura não confirmou a tempo.
const UNCONFIRMED_HINT = 'Atualize o painel para conferir'

interface PendingBadgeProps {
  operation: IPendingOperation
}

/** Selo do acompanhamento de uma ação no box, com a mensagem/dica da fase. */
const PendingBadge: FC<PendingBadgeProps> = ({ operation }) => {
  const { theme, isMobile } = useTheme()
  const copy = PHASE_COPY[operation.phase]

  const detail =
    operation.phase === 'failed'
      ? operation.message
      : operation.phase === 'unconfirmed'
        ? UNCONFIRMED_HINT
        : undefined

  return (
    <div className="flex flex-col gap-0.5">
      <Tooltip text={copy.tooltip}>
        <StatusBadge tone={copy.tone} icon={copy.icon} outlined>
          {isMobile ? (copy.mobileLabel ?? copy.label) : copy.label}
        </StatusBadge>
      </Tooltip>
      {detail && (
        <span className="text-[11px]" style={{ color: theme.text.opacity }}>
          {detail}
        </span>
      )}
    </div>
  )
}

export { PendingBadge }
