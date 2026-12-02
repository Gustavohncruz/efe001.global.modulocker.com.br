import type { FC } from 'react'
import { IconUnlink, IconAlertCircle, IconCpu } from '@tabler/icons-react'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import type { ParkHealthSummary, ParkIssueType } from '../types'

interface SubsystemCardProps {
  summary?: ParkHealthSummary
  loading?: boolean
  /** Eventos de driver offline (fonte MQTT), não modulockers. */
  driverOffline?: number
  /** Unidades atingidas por esses eventos, quando o evento reporta. */
  driverOfflineUnidades?: number
  onDetails: (tipo: ParkIssueType) => void
}

/**
 * Seção "Subsistema Modulocker" (antiga "Dispositivos").
 *
 * Os KPIs contam modulockers afetados, não peças: o que decide a ação é em
 * quantas unidades ir mexer. O total de bridges é contexto, e vive no cabeçalho.
 *
 * Cada KPI leva ao **seu** recorte — bridge offline e controladora muda são
 * populações distintas, e mandar os dois para a mesma lista fazia a contagem do
 * card não bater com a da listagem.
 */
const SubsystemCard: FC<SubsystemCardProps> = ({
  summary,
  // loading,
  driverOffline,
  driverOfflineUnidades,
  onDetails
}) => {
  const bridges = summary?.bridges

  // Só o que tem listagem própria conta aqui: driver offline vem do MQTT e não
  // tem página de afetados, então não pode habilitar o "Detalhes".
  const comProblema =
    (bridges?.modulockersComOffline ?? 0) +
    (bridges?.modulockersSemControladora ?? 0)

  const contexto = bridges
    ? `${bridges.total.toLocaleString('pt-BR')} bridges · ${bridges.online.toLocaleString('pt-BR')} online`
    : undefined

  return (
    <SectionCard
      title="Subsistema Modulocker"
      badge={contexto}
      onDetails={() => onDetails('bridges')}
      detailsDisabled={!comProblema}
    >
      <KpiItem
        label="Modulockers com bridge offline"
        value={bridges?.modulockersComOffline}
        note={
          bridges?.offline
            ? `${bridges.offline} bridge${bridges.offline > 1 ? 's' : ''} fora`
            : undefined
        }
        afetados={bridges?.modulockersComOffline}
        icon={<IconUnlink size={21} />}
        tone="critico"
        // loading={loading}
        onClick={
          bridges?.modulockersComOffline
            ? () => onDetails('bridges')
            : undefined
        }
      />
      <KpiItem
        label="Modulockers com controladora offline"
        value={bridges?.modulockersSemControladora}
        note={
          bridges?.modulockersSemControladora
            ? 'sem resposta ao comando'
            : undefined
        }
        afetados={bridges?.modulockersSemControladora}
        icon={<IconAlertCircle size={21} />}
        tone="critico"
        // loading={loading}
        onClick={
          bridges?.modulockersSemControladora
            ? () => onDetails('sem-controladora')
            : undefined
        }
      />
      <KpiItem
        label="Eventos de driver offline"
        value={driverOffline ?? 0}
        note={
          driverOfflineUnidades
            ? `em ${driverOfflineUnidades} unidades`
            : undefined
        }
        icon={<IconCpu size={21} />}
        tone="atencao"
        // loading={loading}
      />
    </SectionCard>
  )
}

export { SubsystemCard }
