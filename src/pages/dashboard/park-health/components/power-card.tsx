import type { FC } from 'react'
import { IconBolt, IconBattery, IconBellRinging } from '@tabler/icons-react'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import type { ParkHealthSummary, ParkIssueType } from '../types'

interface PowerCardProps {
  summary?: ParkHealthSummary
  loading?: boolean
  onDetails: (tipo: ParkIssueType) => void
}

/** Seção "Alimentação": rede AC, bateria e sirene, lidos do device. */
const PowerCard: FC<PowerCardProps> = ({ summary, onDetails }) => {
  const energia = summary?.energia
  const comProblema = (energia?.semRedeAc ?? 0) + (energia?.semBateria ?? 0)

  return (
    <SectionCard
      title="Alimentação"
      badge={comProblema ? `${comProblema} com problema` : undefined}
      onDetails={() => onDetails('energia')}
      detailsDisabled={!comProblema}
    >
      <KpiItem
        label="Sem rede AC"
        value={energia?.semRedeAc}
        icon={<IconBolt size={21} />}
        tone="critico"
        // loading={loading}
        onClick={energia?.semRedeAc ? () => onDetails('energia') : undefined}
      />
      <KpiItem
        label="Sem bateria"
        value={energia?.semBateria}
        icon={<IconBattery size={21} />}
        tone="critico"
        // loading={loading}
        onClick={energia?.semBateria ? () => onDetails('energia') : undefined}
      />
      <KpiItem
        label="Sirene tocando"
        value={energia?.sireneTocando}
        icon={<IconBellRinging size={21} />}
        tone="atencao"
        // loading={loading}
      />
    </SectionCard>
  )
}

export { PowerCard }
