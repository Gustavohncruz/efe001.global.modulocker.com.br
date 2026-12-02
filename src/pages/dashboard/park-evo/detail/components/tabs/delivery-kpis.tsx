import type { FC } from 'react'
import { KpiItem } from '@/pages/dashboard/components'
import { formatDuration } from '../../../helpers'
import { numero } from '../../helpers'
import type { DeviceTabProps } from './types'

interface DeliveryKpisProps extends Omit<DeviceTabProps, 'onTab'> {
  compact?: boolean
}

const DeliveryKpis: FC<DeliveryKpisProps> = ({ data, onDetail, compact }) => {
  const resumo = data.deliveries.deliveryStats?.summary
  const loading = data.deliveries.loadingDeliveryStats
  const vencendo = data.vencendo.deliveriesInfo?.total

  const falhas = resumo?.failed
    ? [
        resumo.doorOpenFailure
          ? `${numero(resumo.doorOpenFailure)} porta`
          : null,
        resumo.tampered ? `${numero(resumo.tampered)} violação` : null,
        resumo.expired ? `${numero(resumo.expired)} vencida(s)` : null,
        resumo.notifyFailed
          ? `${numero(resumo.notifyFailed)} notificação`
          : null
      ]
        .filter(Boolean)
        .join(' · ')
    : undefined

  return (
    <>
      <KpiItem
        label="Entregas"
        value={resumo?.created ?? '-'}
        loading={loading}
      />
      <KpiItem
        label="Retiradas"
        value={resumo?.picked ?? '-'}
        loading={loading}
        note="pelo destinatário"
      />
      <KpiItem
        label="Coletadas"
        value={resumo?.collected ?? '-'}
        loading={loading}
      />
      <KpiItem
        label="Canceladas"
        value={resumo?.canceled ?? '-'}
        loading={loading}
      />
      <KpiItem
        label="Falhas"
        value={resumo?.failed ?? '-'}
        tone="critico"
        loading={loading}
        note={falhas}
        {...(resumo?.failed
          ? { onClick: () => onDetail('falhas'), hint: 'Detalhes' }
          : {})}
      />
      {!compact && (
        <>
          <KpiItem
            label="Abertura na entrega"
            value={formatDuration(resumo?.deliveryDoorMedianSec ?? null)}
            loading={loading}
            note="mediana da porta aberta"
          />
          <KpiItem
            label="Abertura na retirada"
            value={formatDuration(resumo?.pickupDoorMedianSec ?? null)}
            loading={loading}
            note="mediana da porta aberta"
          />
          <KpiItem
            label="Permanência"
            value={formatDuration(resumo?.dwellMedianSec ?? null)}
            loading={loading}
            note={
              resumo?.dwellMaxSec
                ? `mediana · mín ${formatDuration(resumo.dwellMinSec)} · máx ${formatDuration(resumo.dwellMaxSec)}`
                : 'mediana'
            }
          />
          <KpiItem
            label="Retiradas hoje"
            value={resumo?.pickedToday ?? '-'}
            loading={loading}
          />
        </>
      )}
      <KpiItem
        label="Vencem em 24 h"
        value={vencendo ?? '-'}
        tone="atencao"
        loading={
          data.vencendo.loadingDeliveries && !data.vencendo.deliveriesInfo
        }
        note="aguardando retirada"
        {...(vencendo
          ? { onClick: () => onDetail('vencendo'), hint: 'Detalhes' }
          : {})}
      />
    </>
  )
}

export { DeliveryKpis }
