import type { FC } from 'react'
import { IconPlugConnected, IconWifi } from '@tabler/icons-react'
import { EmptyState, ModalContainer, SkeletonCard } from '@/components/common'
import { useTheme } from '@/theme'
import { useServicesModemClients } from '../services'

interface ModalLiveClientsProps {
  modemId?: string
  open: boolean
  onClose: () => void
}

/**
 * Quem está conectado no modem agora.
 *
 * Modal, e não página: é leitura ao vivo, cabe em pouco espaço e depende de o
 * aparelho responder — a página de cadastro não pode ficar refém disso.
 *
 * @param modemId aparelho a consultar
 * @param open a busca só dispara com ele aberto
 * @param onClose fecha o modal
 */
const ModalLiveClients: FC<ModalLiveClientsProps> = ({
  modemId,
  open,
  onClose
}) => {
  const { theme } = useTheme()

  const { clients, reachable, loadingClients } = useServicesModemClients(
    modemId,
    open && !!modemId
  )

  const connected = clients.filter((client) => client.present !== false)

  return (
    <ModalContainer open={open} onClose={onClose} title="Conectados agora">
      {loadingClients ? (
        <SkeletonCard mode="list" lineCount={3} />
      ) : !reachable ? (
        <EmptyState message="O aparelho não respondeu. Esta leitura é feita no próprio modem, então ele precisa estar online." />
      ) : connected.length === 0 ? (
        <EmptyState message="Nenhum cliente conectado no momento." />
      ) : (
        <div className="flex flex-col gap-2">
          {connected.map((client) => (
            <div
              key={client.mac}
              className="flex items-center gap-3 rounded-lg border p-3"
              style={{
                backgroundColor: theme.background.primary,
                borderColor: theme.border.secondary
              }}
            >
              <span style={{ color: theme.text.opacity }}>
                {client.link === 'wifi' ? (
                  <IconWifi size={18} />
                ) : (
                  <IconPlugConnected size={18} />
                )}
              </span>

              <div className="flex flex-col">
                <span className="font-medium">
                  {client.name || client.hostname || 'Sem nome anunciado'}
                </span>
                <span
                  className="font-mono text-xs"
                  style={{ color: theme.text.opacity }}
                >
                  {client.ip ?? 'sem IP por DHCP'} · {client.mac}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </ModalContainer>
  )
}

export { ModalLiveClients }
