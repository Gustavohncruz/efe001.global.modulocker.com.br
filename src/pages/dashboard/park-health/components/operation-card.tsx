import type { FC } from 'react'
import {
  IconLockOpen,
  IconDoor,
  IconShieldX,
  IconAccessPoint
} from '@tabler/icons-react'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import type { ParkHealthSummary, ParkIssueType } from '../types'

interface OperationCardProps {
  summary?: ParkHealthSummary
  loading?: boolean
  onDetails: (tipo: ParkIssueType) => void
}

/**
 * Seção "Operação": falhas de abertura, portas abertas indevidamente e violações.
 */
const OperationCard: FC<OperationCardProps> = ({
  summary,
  // loading,
  onDetails
}) => {
  const op = summary?.operacao

  const unidades = (total?: number) =>
    total ? `em ${total} unidade${total > 1 ? 's' : ''}` : undefined

  return (
    <SectionCard
      title="Operação"
      badge={
        op?.modulockersComFalhaAbertura
          ? `${op.modulockersComFalhaAbertura} com falha`
          : undefined
      }
      onDetails={() => onDetails('falha-abertura')}
      detailsDisabled={!op?.boxesFalhaAbertura}
    >
      <KpiItem
        label="Falha na abertura"
        value={op?.boxesFalhaAbertura}
        note={unidades(op?.modulockersComFalhaAbertura)}
        afetados={op?.modulockersComFalhaAbertura}
        icon={<IconLockOpen size={21} />}
        tone="critico"
        // loading={loading}
        onClick={
          op?.boxesFalhaAbertura ? () => onDetails('falha-abertura') : undefined
        }
      />
      <KpiItem
        label="Porta aberta"
        value={op?.portasAbertasIndevidas}
        note={unidades(op?.modulockersComPortaAberta)}
        afetados={op?.modulockersComPortaAberta}
        icon={<IconDoor size={21} />}
        tone="atencao"
        // loading={loading}
        onClick={
          op?.portasAbertasIndevidas
            ? () => onDetails('porta-aberta')
            : undefined
        }
      />
      <KpiItem
        label="Box violado"
        value={op?.boxesViolados}
        note={unidades(op?.modulockersComBoxViolado)}
        afetados={op?.modulockersComBoxViolado}
        icon={<IconShieldX size={21} />}
        tone="atencao"
        // loading={loading}
        onClick={op?.boxesViolados ? () => onDetails('violado') : undefined}
      />
      <KpiItem
        label="Tamper ativo"
        value={op?.modulockersComTamper}
        afetados={op?.modulockersComTamper}
        icon={<IconAccessPoint size={21} />}
        tone="atencao"
        // loading={loading}
        onClick={
          op?.modulockersComTamper ? () => onDetails('violado') : undefined
        }
      />
    </SectionCard>
  )
}

export { OperationCard }
