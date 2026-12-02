import type { FC } from 'react'
import {
  IconPlugConnected,
  IconWifi,
  IconDeviceMobile,
  IconHelp
} from '@tabler/icons-react'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import { ParkConnection, type ParkHealthSummary } from '../types'

interface NetworkCardProps {
  summary?: ParkHealthSummary
  loading?: boolean
}

/**
 * Seção "Conectividade".
 *
 * A classificação é determinística no backend — não é inferida pelo nome da
 * operadora, como fazia a tela antiga de estatística de rede.
 */
const NetworkCard: FC<NetworkCardProps> = ({ summary }) => {
  const conectividade = summary?.conectividade
  const indefinidos =
    (conectividade?.[ParkConnection.indefinido] ?? 0) +
    (conectividade?.semResposta ?? 0)

  return (
    <SectionCard title="Conectividade">
      <KpiItem
        label="Ethernet"
        value={conectividade?.[ParkConnection.ethernet]}
        icon={<IconPlugConnected size={21} />}
        tone="ok"
        // loading={loading}
      />
      <KpiItem
        label="WiFi"
        value={conectividade?.[ParkConnection.wifi]}
        icon={<IconWifi size={21} />}
        tone="ok"
        // loading={loading}
      />
      <KpiItem
        label="Mobile"
        value={conectividade?.[ParkConnection.mobile]}
        icon={<IconDeviceMobile size={21} />}
        tone="ok"
        // loading={loading}
      />
      <KpiItem
        label="Indefinido"
        value={indefinidos}
        icon={<IconHelp size={21} />}
        tone="atencao"
        // loading={loading}
      />
    </SectionCard>
  )
}

export { NetworkCard }
