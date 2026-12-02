import type { FC } from 'react'
import { toast } from 'react-hot-toast'
import { IconStack2 } from '@tabler/icons-react'
import { EmptyState, IconTextButton, StatusBadge } from '@/components/common'
import type { DelphiThreadStack } from '@/pages/environment/types'
import { useTheme } from '@/theme'
import {
  EMPTY,
  STACK_STATUS_LABELS,
  STACK_STATUS_TONES,
  formatDateTime,
  hasPendingStack,
  stackGroupTitle,
  stackOrigin
} from '../helpers'
import {
  useServicesDelphiCaptureStacks,
  useServicesGetDelphiStacks
} from '../services'

const StackItem: FC<{ stack: DelphiThreadStack }> = ({ stack }) => {
  const { theme } = useTheme()

  return (
    <article
      className="flex flex-col gap-2 rounded-[13px] border p-3 text-left"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex flex-row flex-wrap items-center gap-x-3 gap-y-1">
        <StatusBadge tone={STACK_STATUS_TONES[stack.status]} dot>
          {STACK_STATUS_LABELS[stack.status]}
        </StatusBadge>
        <span className="text-sm font-semibold">
          {formatDateTime(stack.createdAt)}
        </span>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {stackOrigin(stack)}
        </span>
        <span className="font-mono text-xs">PID {stack.pid ?? EMPTY}</span>
        {stack.status === 'done' && (
          <span className="text-xs font-medium">
            {stack.stuck ?? 0} {stack.stuck === 1 ? 'parada' : 'paradas'}
          </span>
        )}
      </div>

      {stack.status === 'pending' && (
        <span className="text-[13px]" style={{ color: theme.text.opacity }}>
          Aguardando a próxima coleta (até 1 min).
        </span>
      )}
      {stack.status === 'failed' && (
        <span
          className="text-[13px] break-words"
          style={{ color: theme.text.error }}
        >
          {stack.error ?? 'A captura falhou.'}
        </span>
      )}
      {stack.status === 'done' && !stack.groups.length && (
        <span className="text-[13px]" style={{ color: theme.text.opacity }}>
          Nenhuma thread parada no momento da captura.
        </span>
      )}
      {stack.groups.map((group, index) => (
        <div key={index} className="flex flex-col gap-1">
          <span className="text-[13px] font-semibold">
            {stackGroupTitle(group.count, group.since)}
          </span>
          <ol
            className="m-0 max-h-64 list-none overflow-auto rounded-lg p-2 font-mono text-xs"
            style={{ backgroundColor: theme.background.primary }}
          >
            {group.frames.map((frame, i) => (
              <li key={i} className="break-all">
                {frame}
              </li>
            ))}
          </ol>
        </div>
      ))}
    </article>
  )
}

interface StacksPanelProps {
  hostId: string
  serviceName: string
  canCapture: boolean
}

const StacksPanel: FC<StacksPanelProps> = ({
  hostId,
  serviceName,
  canCapture
}) => {
  const { theme } = useTheme()
  const { stacks, getStacks, loadingStacks } = useServicesGetDelphiStacks(
    hostId,
    serviceName
  )
  const { captureStacks, capturing } = useServicesDelphiCaptureStacks()
  const pending = hasPendingStack(stacks)

  const capture = () =>
    toast
      .promise(captureStacks(hostId, serviceName), {
        loading: 'Pedindo a captura das pilhas…',
        success: 'Captura pedida. As pilhas são lidas na próxima coleta.',
        error: 'O ews038 recusou a captura.'
      })
      .then(
        () => getStacks(),
        () => undefined
      )

  return (
    <div className="flex flex-col gap-3 text-left">
      <div className="flex flex-row flex-wrap items-center justify-between gap-3">
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {pending
            ? 'Aguardando a próxima coleta; a lista atualiza sozinha.'
            : 'Pilhas das threads paradas, da mais nova para a mais antiga.'}
        </span>
        {canCapture && (
          <IconTextButton
            icon={<IconStack2 size={16} />}
            label={pending ? 'Aguardando coleta' : 'Capturar pilhas agora'}
            color="secondary"
            disabled={pending || capturing}
            onClick={capture}
          />
        )}
      </div>
      {stacks.length ? (
        <div className="flex flex-col gap-3">
          {stacks.map((stack) => (
            <StackItem key={stack.id} stack={stack} />
          ))}
        </div>
      ) : (
        !loadingStacks && (
          <EmptyState message="Nenhuma captura de pilhas deste serviço." />
        )
      )}
    </div>
  )
}

export { StacksPanel }
