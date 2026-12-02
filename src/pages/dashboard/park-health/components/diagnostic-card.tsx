import type { FC } from 'react'
import { useTheme, withAlpha } from '@/theme'
import { SectionCard } from '@/pages/dashboard/components'
import type { ParkHealthSummary, ParkIssueType } from '../types'

/** Rótulos dos códigos reportados por `results.health` do firmware. */
const ROTULO_ISSUE: Record<string, string> = {
  STUCK_ON_SCREEN: 'Travado em tela',
  NO_USER_INTERACTION: 'Sem interação',
  NAVIGATION_STUCK: 'Navegação travada'
}

interface DiagnosticCardProps {
  summary?: ParkHealthSummary
  loading?: boolean
  onDetails: (tipo: ParkIssueType) => void
}

/**
 * Seção "Diagnóstico": autodiagnóstico embutido no firmware (`results.health`).
 *
 * A contagem vem acompanhada da cobertura porque firmware antigo não reporta
 * esse bloco.
 */
const DiagnosticCard: FC<DiagnosticCardProps> = ({ summary, onDetails }) => {
  const { theme } = useTheme()
  const diag = summary?.diagnostico

  return (
    <SectionCard
      title="Diagnóstico"
      badge={
        diag
          ? `${diag.modulockersComIssues} de ${diag.cobertura} que reportam`
          : undefined
      }
      onDetails={() => onDetails('health')}
      detailsDisabled={!diag?.modulockersComIssues}
    >
      <div className="col-span-full text-left">
        <div className="flex flex-row gap-2 flex-wrap">
          {diag?.issues?.length ? (
            diag.issues.map(({ codigo, total }) => (
              <span
                key={codigo}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border"
                style={{
                  borderColor: withAlpha(theme.text.warning, 0.3),
                  backgroundColor: withAlpha(theme.text.warning, 0.08)
                }}
              >
                <span
                  className="rounded-full"
                  style={{ width: 8, height: 8, backgroundColor: theme.text.warning }}
                />
                <span className="text-xs font-semibold" style={{ color: theme.text.primary }}>
                  {total.toLocaleString('pt-BR')}
                </span>
                <span className="text-xs" style={{ color: theme.text.opacity }}>
                  {ROTULO_ISSUE[codigo] ?? codigo}
                </span>
              </span>
            ))
          ) : (
            <span className="text-[13px]" style={{ color: theme.text.opacity }}>
              Nenhum diagnóstico reportado.
            </span>
          )}
        </div>
      </div>
    </SectionCard>
  )
}

export { DiagnosticCard }
