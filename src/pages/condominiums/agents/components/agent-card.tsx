import type { FC } from 'react'
import { useMemo, useState } from 'react'
import {
  IconBan,
  IconDeviceMobile,
  IconHeadset,
  IconId,
  IconLock,
  IconShieldCog,
  IconUser
} from '@tabler/icons-react'
import { Switch } from '@/components/form'
import { Modal, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import { useLoginStore } from '@/store'
import type { IAgentHandler, INewAgentResponse } from '../../types'
import { toAgentCardView } from '../transformers'
import { useAgentsActions } from '../services'
import { AgentsContextMenu } from './context-menu'

interface AgentCardData extends INewAgentResponse {
  isAdmin?: boolean
}

interface AgentCardProps {
  data: AgentCardData
  refetch?: () => void
  onPatch?: (id: string, patch: Partial<INewAgentResponse>) => void
}

const PATCH_FIELD: Partial<
  Record<IAgentHandler['endpoint'], 'useManagementApp' | 'useSupport'>
> = {
  app: 'useManagementApp',
  support: 'useSupport'
}

const AgentCard: FC<AgentCardProps> = ({ data, refetch, onPatch }) => {
  const { theme } = useTheme()

  const agent = toAgentCardView(data)

  const isBackoffice = useLoginStore().currentAccount?.type === 'backoffice'

  const { postAgentHandler, loadingHandler } = useAgentsActions()

  const [blockModalOpen, setBlockModalOpen] = useState(false)

  const switchDisabled = useMemo(() => {
    if (isBackoffice) return false
    if (data.masterAdmin) return true
    if (!data.isAdmin) return true
    return false
  }, [isBackoffice, data.masterAdmin, data.isAdmin])

  const runHandler = (
    endpoint: IAgentHandler['endpoint'],
    nextChecked: boolean
  ) => {
    const action: IAgentHandler['action'] =
      endpoint === 'block'
        ? nextChecked
          ? 'block'
          : 'unblock'
        : nextChecked
          ? 'use'
          : 'revoke'

    postAgentHandler({
      endpoint,
      action,
      manager: data.id,
      condo: data.condoId
    }).then(() => {
      const field = PATCH_FIELD[endpoint]
      if (field && onPatch) {
        onPatch(data.id, { [field]: nextChecked })
        return
      }
      refetch?.()
    })
  }

  const handleSwitch = (
    endpoint: IAgentHandler['endpoint'],
    nextChecked: boolean
  ) => {
    if (endpoint === 'block' && nextChecked) {
      setBlockModalOpen(true)
      return
    }

    runHandler(endpoint, nextChecked)
  }

  const handleConfirmBlock = () => {
    setBlockModalOpen(false)
    runHandler('block', true)
  }

  const renderSwitch = (
    checked: boolean,
    endpoint: IAgentHandler['endpoint']
  ) => (
    <span
      className={
        switchDisabled || loadingHandler
          ? 'pointer-events-none inline-flex opacity-50'
          : 'inline-flex'
      }
    >
      <Switch
        checked={checked}
        onCheck={() => handleSwitch(endpoint, !checked)}
      />
    </span>
  )

  return (
    <div
      className="flex h-full flex-col rounded-xl border p-4 shadow-sm"
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary
      }}
    >
      {/* Cabeçalho: avatar + nome/perfil + ações */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            style={{
              backgroundColor: theme.decoration.opacity,
              color: theme.decoration.main
            }}
          >
            <IconUser size={22} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className="truncate font-semibold"
                style={{ color: theme.text.primary }}
                title={agent.name}
              >
                {agent.name}
              </span>
              {data.masterAdmin && (
                <Tooltip text="Administrador">
                  <IconShieldCog
                    size={18}
                    style={{ color: theme.text.error }}
                  />
                </Tooltip>
              )}
              {data.disabled && (
                <Tooltip text="Bloqueado">
                  <IconBan size={20} style={{ color: theme.text.error }} />
                </Tooltip>
              )}
            </div>
            {agent.profileLabel && (
              <div className="text-xs" style={{ color: theme.text.opacity }}>
                {agent.profileLabel}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          {(data.isAdmin || isBackoffice) && (
            <AgentsContextMenu
              id={data.id}
              masterAdmin={data.masterAdmin}
              condoId={data.condoId}
              state={data.state}
              refetch={refetch}
            />
          )}
        </div>
      </div>

      {/* Documento */}
      <div className="mt-3 flex items-center gap-2 text-sm">
        <IconId size={18} style={{ color: theme.text.opacity }} />
        <span style={{ color: theme.text.primary }}>
          {agent.docType}: {agent.documentLabel}
        </span>
      </div>

      {/* Telefone + App Gestão */}
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm">
          <IconDeviceMobile size={18} style={{ color: theme.text.opacity }} />
          <span style={{ color: theme.text.primary }}>{agent.phoneLabel}</span>
        </span>
        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            APP GESTÃO
          </span>
          {renderSwitch(data.useManagementApp, 'app')}
        </div>
      </div>

      <hr
        className="my-3"
        style={{ borderColor: theme.border.secondary, opacity: 0.5 }}
      />

      {/* Acesso ao Suporte */}
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm uppercase">
          <IconHeadset size={18} style={{ color: theme.text.opacity }} />
          <span style={{ color: theme.text.opacity }}>ACESSO AO SUPORTE</span>
        </span>
        {renderSwitch(data.useSupport, 'support')}
      </div>

      {/* Bloqueado */}
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm uppercase">
          <IconLock size={18} style={{ color: theme.text.opacity }} />
          <span style={{ color: theme.text.opacity }}>BLOQUEADO</span>
        </span>
        {renderSwitch(data.disabled, 'block')}
      </div>

      <Modal
        open={blockModalOpen}
        title="Bloquear Agente"
        text={`Confirma o bloqueio de ${agent.name}? O agente perderá o acesso ao sistema.`}
        confirmText="Bloquear"
        onClose={() => setBlockModalOpen(false)}
        onConfirm={handleConfirmBlock}
        loading={loadingHandler}
      />
    </div>
  )
}

export { AgentCard }
