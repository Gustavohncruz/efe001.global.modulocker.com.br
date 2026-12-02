import type { FC } from 'react'
import { IconBox } from '@tabler/icons-react'
import { SkeletonBlock, StatusBadge } from '@/components/common'
import { SyncTimelinePanel } from '@/pages/dashboard/park-evo/sync'
import { useGetDeviceBoxesService } from '@/services/dashboard'
import { useTheme } from '@/theme'
import type { IndicatorItem } from '@/pages/dashboard/types'

/**
 * @param item encomenda recusada, com `refs` do recebimento
 * @returns a linha do tempo da criação e o box lido ao vivo no equipamento
 */
const DeliveryInboxDetail: FC<{ item: IndicatorItem }> = ({ item }) => {
  const { theme } = useTheme()
  const refs = item.refs ?? {}
  const { data, isLoading, error } = useGetDeviceBoxesService(
    refs.serialNumber,
    { onError: () => {} }
  )
  const box = data?.boxes?.find((entry) => String(entry.tag) === refs.tag)
  const presa = !!box?.delivery && box.delivery.id === refs.deliveryId

  return (
    <div className="flex flex-col gap-3 p-3 text-left text-sm">
      <div className="flex flex-row flex-wrap items-center gap-2">
        <IconBox size={18} />
        <span className="font-semibold">Box {refs.tag ?? '-'}</span>
        {isLoading ? (
          <SkeletonBlock className="h-5 w-40 animate-pulse rounded" />
        ) : error || !data ? (
          <span style={{ color: theme.text.opacity }}>
            Não foi possível ler o equipamento agora.
          </span>
        ) : !box ? (
          <span style={{ color: theme.text.opacity }}>
            Box não encontrado na leitura do equipamento.
          </span>
        ) : (
          <>
            <StatusBadge tone={presa ? 'error' : 'success'} dot>
              {presa ? 'Preso com esta encomenda' : 'Sem esta encomenda'}
            </StatusBadge>
            <span style={{ color: theme.text.opacity }}>
              {box.available
                ? 'disponível'
                : `indisponível${box.reason ? ` (${box.reason})` : ''}`}
            </span>
          </>
        )}
      </div>
      {refs.inboxId && (
        <SyncTimelinePanel source="delivery" id={refs.inboxId} />
      )}
    </div>
  )
}

export { DeliveryInboxDetail }
