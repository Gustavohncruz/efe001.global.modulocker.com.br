import type { FC } from 'react'
import { ModalContainer, StatusBadge } from '@/components/common'
import { useTheme } from '@/theme'
import type { IMlsw } from '../../types'
import { useServicesVenueLink } from '../services'
import { formatDate } from './status'

interface ModalHistoryProps {
  open: boolean
  mlsw: IMlsw | null
  onClose: () => void
}

/**
 * Por onde o equipamento passou, e o que rendeu em cada lugar.
 *
 * O período vem das passagens (chegada e saída); o resumo vem das reservas
 * iniciadas dentro daquela janela, pela hora do fato no equipamento. É o que
 * responde "esse Modulocker rendeu na feira?" sem abrir a listagem de reservas
 * e filtrar data na mão.
 *
 * `boxes` é quantas portas diferentes foram usadas, e não o total de reservas:
 * é o número que mostra se o equipamento inteiro trabalhou ou se metade dele
 * ficou parada.
 */
const ModalHistory: FC<ModalHistoryProps> = ({ open, mlsw, onClose }) => {
  const { theme } = useTheme()

  const { venueHistory, loadingHistory } = useServicesVenueLink(
    mlsw?.serialNumber,
    { enabled: open && !!mlsw?.serialNumber }
  )

  return (
    <ModalContainer
      open={open}
      title={`Histórico de ${mlsw?.description ?? ''}`}
      size="lg"
      onClose={onClose}
      loading={loadingHistory}
    >
      <div className="flex flex-col gap-4">
        <span
          className="font-mono text-xs"
          style={{ color: theme.text.opacity }}
        >
          {mlsw?.serialNumber}
        </span>

        {!loadingHistory && !venueHistory?.length && (
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            Este equipamento ainda não passou por nenhum local de instalação.
          </span>
        )}

        {(venueHistory ?? []).map((stay) => (
          <div
            key={stay.id}
            className="flex flex-col gap-2 border-t pt-3"
            style={{ borderColor: theme.border.secondary }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold">{stay.venue}</span>

              {!stay.leftAt && (
                <StatusBadge tone="success" dot>
                  está aqui agora
                </StatusBadge>
              )}
            </div>

            <span className="text-sm" style={{ color: theme.text.opacity }}>
              {stay.leftAt
                ? `De ${formatDate(stay.arrivedAt)} a ${formatDate(stay.leftAt)}`
                : `Desde ${formatDate(stay.arrivedAt)}`}
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge>{`${stay.usage?.rents ?? 0} reservas`}</StatusBadge>
              <StatusBadge>{`${stay.usage?.boxes ?? 0} portas usadas`}</StatusBadge>
              <StatusBadge>{`${stay.usage?.users ?? 0} usuários`}</StatusBadge>
              {!!stay.usage?.open && (
                <StatusBadge tone="warning">{`${stay.usage.open} em aberto`}</StatusBadge>
              )}
            </div>
          </div>
        ))}
      </div>
    </ModalContainer>
  )
}

export { ModalHistory }
