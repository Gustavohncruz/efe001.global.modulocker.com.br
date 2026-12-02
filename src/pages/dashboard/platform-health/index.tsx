import { useMemo, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  IconAlertTriangle,
  IconBell,
  IconDeviceMobileMessage,
  IconInbox,
  IconPackage,
  IconSend
} from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { RefreshButton } from '@/components/common'
import { commonHeaders } from '@/helpers/headers'
import { useTheme, withAlpha } from '@/theme'
import type { ContentHeader } from '@/types/common'
import type { PlatformIndicator } from '@/pages/dashboard/types'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import { useServicesGetPlatformIndicators } from './services'
import { areaLabel, formatTotal, severityTone, sourceLabel } from './helpers'

const dashboardHeader: ContentHeader = commonHeaders.dashboard.platformHealth

const areaIcon: Record<string, ReactNode> = {
  'delivery-fsm': <IconPackage size={21} />,
  'device-outbox': <IconSend size={21} />,
  'device-inbox': <IconInbox size={21} />,
  notification: <IconBell size={21} />
}

const colunasPorQuantidade = (quantidade: number): 2 | 3 | 4 =>
  quantidade % 3 === 0 ? 3 : quantidade === 2 ? 2 : 4

const PlatformHealthDashboard = () => {
  const navigate = useNavigate()
  const { theme } = useTheme()

  const { snapshot, loadingSnapshot, refreshingSnapshot, refreshSnapshot } =
    useServicesGetPlatformIndicators()

  const byArea = useMemo(() => {
    const groups = new Map<string, PlatformIndicator[]>()

    for (const indicator of snapshot?.indicators ?? []) {
      groups.set(indicator.area, [
        ...(groups.get(indicator.area) ?? []),
        indicator
      ])
    }

    return [...groups.entries()]
  }, [snapshot])

  const abrir = (indicator: PlatformIndicator) =>
    navigate(`/dashboards/platform-health/afetados/${indicator.key}`)

  const comProblema = (indicators: PlatformIndicator[]) =>
    indicators.reduce((soma, indicator) => soma + (indicator.total ?? 0), 0)

  return (
    <ContentWrapper contentHeader={dashboardHeader}>
      <PageContent>
        <div className="mx-auto w-full text-left" style={{ maxWidth: 1600 }}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-row flex-wrap items-center justify-between gap-3">
              <span
                className="text-[13px] font-medium"
                style={{ color: theme.text.opacity }}
              >
                {snapshot
                  ? `${formatTotal(snapshot.totalIssues)} item(ns) pedindo atuação · atualizado ${new Date(snapshot.computedAt).toLocaleTimeString('pt-BR')}`
                  : 'Carregando os indicadores da plataforma'}
              </span>
              <RefreshButton
                onClick={() => refreshSnapshot()}
                loading={loadingSnapshot || refreshingSnapshot}
              />
            </div>

            {snapshot?.unavailableSources?.map((entry) => (
              <div
                key={entry.source}
                className="flex items-center gap-2 rounded-[10px] border px-3 py-2 text-[13px]"
                style={{
                  borderColor: withAlpha(theme.text.warning, 0.5),
                  color: theme.text.warning
                }}
              >
                <IconAlertTriangle size={18} />
                Os indicadores de {sourceLabel[entry.source] ??
                  entry.source}{' '}
                não puderam ser apurados: {entry.reason}
              </div>
            ))}

            {byArea.map(([area, indicators]) => {
              const pendentes = comProblema(indicators)

              return (
                <SectionCard
                  key={area}
                  title={areaLabel[area] ?? area}
                  colunas={colunasPorQuantidade(indicators.length)}
                  badge={`${formatTotal(pendentes)} com problema`}
                  badgeAlerta={pendentes > 0}
                >
                  {indicators.map((indicator) => (
                    <KpiItem
                      key={indicator.key}
                      label={indicator.title}
                      value={indicator.total ?? '-'}
                      icon={
                        areaIcon[indicator.area] ?? (
                          <IconDeviceMobileMessage size={21} />
                        )
                      }
                      tone={severityTone[indicator.severity]}
                      loading={loadingSnapshot}
                      note={
                        indicator.unavailable
                          ? 'Origem indisponível'
                          : undefined
                      }
                      hint={
                        indicator.unavailable
                          ? 'Ver o motivo'
                          : indicator.total
                            ? 'Ver itens e agir'
                            : undefined
                      }
                      onClick={
                        indicator.unavailable || indicator.total
                          ? () => abrir(indicator)
                          : undefined
                      }
                    />
                  ))}
                </SectionCard>
              )
            })}
          </div>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default PlatformHealthDashboard
