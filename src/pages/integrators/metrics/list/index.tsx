import { useEffect, useState } from 'react'
import { IconHeartHandshake } from '@tabler/icons-react'
import {
  HorizontalScrollHint,
  InfoBanner,
  Segmented,
  type SegOption
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useListingFilters } from '@/contexts/filters-context'
import { useTheme } from '@/theme'
import type {
  DeliveryStatusFilter,
  FailureSource,
  IntegratorWindow
} from '@/pages/integrators/types'
import {
  CondosTable,
  DeliveriesTable,
  FailuresTable,
  IntegratorsToolbar,
  OverviewKpis,
  PartnersTable,
  TimelineChart,
  TracePanel
} from '../components'
import { numero } from '../helpers'
import { useServicesGetIntegratorKpis } from '../services'
import { childHeader, commonHeaders } from '@/helpers/headers'

const ABAS = [
  { value: 'geral', label: 'Visão geral' },
  { value: 'parceiros', label: 'Por parceiro' },
  { value: 'problemas', label: 'Problemas' },
  { value: 'falhas', label: 'Falhas de chamada' },
  { value: 'rastro', label: 'Rastro' },
  { value: 'entregas', label: 'Entregas' },
  { value: 'api', label: 'API dos parceiros' },
  { value: 'condos', label: 'Condomínios WPP' }
] as const

type AbaKey = (typeof ABAS)[number]['value']

const ABA_ITEMS: SegOption<AbaKey>[] = ABAS.map(({ value, label }) => ({
  value,
  label
}))

/** Filtros que pertencem a uma aba só e não sobrevivem à troca dela. */
const FILTROS_DA_ABA = ['tipo', 'origem', 'ativos', 'search']

const PLACEHOLDER_BUSCA: Partial<Record<AbaKey, string>> = {
  rastro: 'UUID, condomínio, destinatário ou telefone',
  condos: 'Condomínio ou descrição'
}

const header = childHeader(commonHeaders.dashboard.parkHealth, {
  title: 'Integradores',
  goBack: '/dashboards/park',
  Icon: <IconHeartHandshake size={26} />
})

/**
 * Detalhes do painel de integradores.
 *
 * Aba, janela, filtros e paginação vivem nos filtros ativos — ou seja, na URL:
 * quem chega por um tile do dashboard cai na aba certa já filtrada, e o link
 * continua valendo depois de um refresh ou colado para outra pessoa.
 */
const IntegratorMetricsList = () => {
  const { theme } = useTheme()
  const [traceUuid, setTraceUuid] = useState<string | undefined>()

  const { activeFilters, setActiveFilters } = useListingFilters()

  const aba = ((activeFilters.aba as AbaKey) || 'geral') as AbaKey
  const window = ((activeFilters.janela as IntegratorWindow) ||
    '24h') as IntegratorWindow
  const busca = (activeFilters.search as string) || ''

  // Links antigos do dashboard apontavam esses dois tipos para a aba
  // Problemas; hoje eles são falhas de chamada, com a origem correspondente.
  useEffect(() => {
    const tipo = activeFilters.tipo as string

    if (aba !== 'problemas' || !['callback-failed', 'api-error'].includes(tipo))
      return

    setActiveFilters((anterior: Record<string, unknown>) => ({
      ...anterior,
      offset: 0,
      aba: 'falhas',
      origem: tipo === 'api-error' ? 'inbound' : 'outbound',
      tipo: undefined
    }))
  }, [aba, activeFilters.tipo])

  const trocarAba = (proxima: AbaKey) =>
    setActiveFilters((anterior: Record<string, unknown>) => {
      const proximo: Record<string, unknown> = {
        ...anterior,
        offset: 0,
        aba: proxima
      }

      FILTROS_DA_ABA.forEach((chave) => delete proximo[chave])

      return proximo
    })

  // Cabeçalho resume o mesmo /kpis do dashboard: quem abre os detalhes não
  // precisa voltar para saber o tamanho do problema.
  const { kpis, problemAgeMinutes, range, previousRange, loadingKpis } =
    useServicesGetIntegratorKpis(window)

  const resumo = kpis
    ? [
        `${numero(kpis.totalCallbacks.current)} chamadas`,
        `${numero(kpis.failedCallbacks.current)} falhas`,
        `${numero(kpis.totalDeliveries.current)} entregas`,
        `${numero(kpis.problemRecords.current)} registros problemáticos`
      ].join(' · ')
    : ''

  const statusProblemas = ((activeFilters.tipo as string) ||
    'problem') as DeliveryStatusFilter

  const origemFalhas = ((activeFilters.origem as string) ||
    'all') as FailureSource

  return (
    <>
      <ContentWrapper contentHeader={header}>
        <PageContent>
          <div className="w-full text-left mx-auto" style={{ maxWidth: 1600 }}>
            <div className="flex flex-col gap-4">
              <HorizontalScrollHint>
                <Segmented
                  value={aba}
                  options={ABA_ITEMS}
                  onChange={trocarAba}
                />
              </HorizontalScrollHint>
              <IntegratorsToolbar
                aba={aba}
                resumo={loadingKpis && !resumo ? 'carregando…' : resumo}
                placeholderBusca={PLACEHOLDER_BUSCA[aba]}
              />

              {aba === 'geral' && (
                <>
                  <OverviewKpis
                    kpis={kpis}
                    range={range}
                    previousRange={previousRange}
                    loading={loadingKpis}
                  />
                  <TimelineChart window={window} />
                </>
              )}

              {aba === 'parceiros' && <PartnersTable window={window} />}

              {aba === 'problemas' && (
                <div className="flex flex-col gap-2">
                  {/* O critério de idade vem do backend (PROBLEM_AGE_MINUTES),
                      para a tela não repetir o número por conta própria. */}
                  {!!problemAgeMinutes && (
                    <span
                      className="text-xs"
                      style={{ color: theme.text.opacity }}
                    >
                      Pendências contam como problema a partir de{' '}
                      {problemAgeMinutes} min.
                    </span>
                  )}

                  <DeliveriesTable
                    window={window}
                    status={statusProblemas}
                    onTrace={setTraceUuid}
                  />
                </div>
              )}

              {aba === 'falhas' && (
                <FailuresTable
                  window={window}
                  source={origemFalhas}
                  onTrace={setTraceUuid}
                />
              )}

              {aba === 'rastro' &&
                (busca ? (
                  <DeliveriesTable
                    window={window}
                    search={busca}
                    onTrace={setTraceUuid}
                  />
                ) : (
                  <InfoBanner>
                    Informe um termo na busca para localizar a notificação. A
                    janela selecionada limita o período pesquisado.
                  </InfoBanner>
                ))}

              {aba === 'entregas' && (
                <DeliveriesTable window={window} onTrace={setTraceUuid} />
              )}

              {aba === 'api' && <PartnersTable window={window} />}

              {aba === 'condos' && (
                <CondosTable
                  search={busca}
                  activeOnly={activeFilters.ativos as string}
                />
              )}
            </div>
          </div>
        </PageContent>
      </ContentWrapper>

      <TracePanel uuid={traceUuid} onClose={() => setTraceUuid(undefined)} />
    </>
  )
}

export { IntegratorMetricsList }
