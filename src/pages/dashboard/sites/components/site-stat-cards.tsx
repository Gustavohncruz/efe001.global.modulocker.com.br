import type { FC, ReactNode } from 'react'
import {
  IconBoxMultiple,
  IconClockExclamation,
  IconClockHour4,
  IconLayoutGrid,
  IconLockOpenOff,
  IconPackage,
  IconPlugConnected,
  IconPlugConnectedX,
  IconShieldExclamation,
  IconUsers
} from '@tabler/icons-react'
import { StatCard, type StatTone } from '@/components/common'
import {
  isSiteDetailInfo,
  type IBoxQuantityInfo,
  type ISiteInfoResponse
} from '../../types'

interface SiteStat {
  key: string
  icon: ReactNode
  label: string
  value: ReactNode
  tone?: StatTone
  action?: { label: string; onClick: () => void }
}

interface SiteStatCardsProps {
  info?: ISiteInfoResponse
  onListOffline: () => void
  onListTampered: () => void
  /** Abre o detalhamento por tamanho de box do card. */
  onShowBoxes: (title: string, boxes?: IBoxQuantityInfo) => void
}

const EMPTY = '-'

/**
 * Cartões de estatística da instalação. Sem condomínio selecionado mostra os
 * números do parque; com condomínio, o detalhamento de boxes e encomendas.
 */
const SiteStatCards: FC<SiteStatCardsProps> = ({
  info,
  onListOffline,
  onListTampered,
  onShowBoxes
}) => {
  const detail = isSiteDetailInfo(info) ? info : undefined
  const general = info && !isSiteDetailInfo(info) ? info : undefined

  const stats: SiteStat[] = detail
    ? [
        {
          key: 'boxes',
          icon: <IconLayoutGrid size={18} />,
          label: 'Total de Armários/Boxes',
          value:
            detail.modulocker.modules || detail.modulocker.boxes
              ? `${detail.modulocker.modules}/${detail.modulocker.boxes}`
              : EMPTY,
          action: {
            label: 'Detalhes',
            onClick: () =>
              onShowBoxes('Total de Armários/Boxes', detail.modulocker.info)
          }
        },
        {
          key: 'available',
          icon: <IconPackage size={18} />,
          label: 'Disponível',
          value: detail.available.quantity ?? EMPTY,
          tone: 'success',
          action: {
            label: 'Detalhes',
            onClick: () => onShowBoxes('Disponível', detail.available.info)
          }
        },
        {
          key: 'waitingPickup',
          icon: <IconClockHour4 size={18} />,
          label: 'Aguardando retirada',
          value: detail.waitingPickup.quantity ?? EMPTY,
          action: {
            label: 'Detalhes',
            onClick: () =>
              onShowBoxes('Aguardando retirada', detail.waitingPickup.info)
          }
        },
        {
          key: 'expired',
          icon: <IconClockExclamation size={18} />,
          label: 'Prazo retirada vencido',
          value: detail.expired.quantity ?? EMPTY,
          tone: 'warning',
          action: {
            label: 'Detalhes',
            onClick: () =>
              onShowBoxes('Prazo retirada vencido', detail.expired.info)
          }
        },
        {
          key: 'tampered',
          icon: <IconLockOpenOff size={18} />,
          label: 'Box violado',
          value: detail.tampered.quantity ?? EMPTY,
          tone: 'error',
          action: {
            label: 'Detalhes',
            onClick: () => onShowBoxes('Box violado', detail.tampered.info)
          }
        },
        {
          key: 'residents',
          icon: <IconUsers size={18} />,
          label: 'Destinatários',
          value: detail.residents ?? EMPTY
        }
      ]
    : [
        {
          key: 'modulockers',
          icon: <IconBoxMultiple size={18} />,
          label: 'Total de Modulocker',
          value: general?.modulocker.quantity ?? EMPTY
        },
        {
          key: 'online',
          icon: <IconPlugConnected size={18} />,
          label: 'Online',
          value: general?.online ?? EMPTY,
          tone: 'success'
        },
        {
          key: 'offline',
          icon: <IconPlugConnectedX size={18} />,
          label: 'Offline',
          value: general?.offline ?? EMPTY,
          tone: 'error',
          action: { label: 'Listar', onClick: onListOffline }
        },
        {
          key: 'tampered',
          icon: <IconShieldExclamation size={18} />,
          label: 'Violado',
          value: general?.tampered.quantity ?? EMPTY,
          tone: 'warning',
          action: { label: 'Listar', onClick: onListTampered }
        },
        {
          key: 'residents',
          icon: <IconUsers size={18} />,
          label: 'Destinatários',
          value: general?.residents ?? EMPTY
        }
      ]

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {stats.map(({ key, ...stat }) => (
        <StatCard key={key} {...stat} />
      ))}
    </div>
  )
}

export { SiteStatCards }
