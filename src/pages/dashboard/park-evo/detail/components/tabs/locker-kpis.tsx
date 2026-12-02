import type { FC } from 'react'
import { KpiItem } from '@/pages/dashboard/components'
import { formatDateTime, formatSince } from '../../../helpers'
import { numero } from '../../helpers'
import type { DeviceTabProps } from './types'

const LockerKpis: FC<Omit<DeviceTabProps, 'onTab'>> = ({ data, onDetail }) => {
  const { atual, resumo } = data
  const loading = data.device.loadingDetail
  const quantos = (status: string) =>
    data.boxesDaLeitura.filter((box) => box.status === status).length
  const comLista = (chave: string, tem: boolean) =>
    tem ? { onClick: () => onDetail(chave), hint: 'Detalhes' } : {}

  return (
    <>
      <KpiItem
        label="Boxes livres"
        value={atual?.boxesDisponiveis ?? '-'}
        loading={loading}
        note={
          atual?.boxesTotal != null
            ? `de ${numero(atual.boxesTotal)} boxes`
            : undefined
        }
        {...comLista('livres', quantos('livre') > 0)}
      />
      <KpiItem
        label="Encomendas no armário"
        value={atual?.encomendasAtivas ?? '-'}
        loading={loading}
        note={
          resumo?.maxEncomendasAtivas != null
            ? `pico de ${numero(resumo.maxEncomendasAtivas)} no período`
            : undefined
        }
        {...comLista('aguardando', !!atual?.encomendasAtivas)}
      />
      <KpiItem
        label="Encomenda mais antiga"
        value={formatSince(atual?.oldestDeliveryAt ?? null)}
        loading={loading}
        note={
          atual?.oldestDeliveryAt
            ? formatDateTime(atual.oldestDeliveryAt)
            : undefined
        }
        {...comLista('antigas', !!atual?.oldestDeliveryAt)}
      />
      <KpiItem
        label="Violados"
        value={atual?.boxesViolados ?? '-'}
        tone="critico"
        loading={loading}
        {...comLista('violados', !!atual?.boxesViolados)}
      />
      <KpiItem
        label="Porta aberta"
        value={atual?.boxesAbertos ?? '-'}
        tone="atencao"
        loading={loading}
        {...comLista('abertos', !!atual?.boxesAbertos)}
      />
      <KpiItem
        label="Offline"
        value={atual?.boxesOffline ?? '-'}
        tone="atencao"
        loading={loading}
        note={
          atual?.modulosOffline
            ? `${numero(atual.modulosOffline)} bridge(s) offline`
            : undefined
        }
        {...comLista('offline', !!atual?.boxesOffline)}
      />
    </>
  )
}

export { LockerKpis }
