import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  IconAlertTriangle,
  IconArrowUpRight,
  IconBug,
  IconCircleCheck,
  IconCircleX,
  IconGauge,
  IconHeartHandshake,
  IconPercentage,
  IconTruckDelivery
} from '@tabler/icons-react'
import { Segmented, type SegOption } from '@/components/common'
import type { IKpiPair, IntegratorWindow } from '@/pages/integrators/types'
import { useGetIntegratorKpis } from '../services'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const WINDOWS: IntegratorWindow[] = ['24h', '7d', '15d', '30d']

const opcoes = WINDOWS.map((janela) => ({
  value: janela,
  label: janela.toUpperCase()
})) as SegOption<IntegratorWindow>[]

const TAXA_OK = 99
const TAXA_ATENCAO = 95

const IntegradoresSection = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const [window, setWindow] = useState<IntegratorWindow>('24h')

  const { kpis, problemAgeMinutes, integratorKpisError } =
    useGetIntegratorKpis(window)

  if (integratorKpisError) return null

  const anterior = (pair?: IKpiPair, sufixo = '') =>
    pair
      ? `anterior: ${pair.previous.toLocaleString('pt-BR')}${sufixo}`
      : undefined

  const verDetalhes = (params: Record<string, string> = {}) => {
    const query = new URLSearchParams({ janela: window, ...params })
    navigate(`/dashboards/park/integradores?${query}`, {
      state: { from: origin }
    })
  }

  const taxa = kpis?.successRatePercent.current
  const toneTaxa =
    taxa === undefined
      ? 'neutro'
      : taxa >= TAXA_OK
        ? 'ok'
        : taxa >= TAXA_ATENCAO
          ? 'atencao'
          : 'critico'

  const breakdown = kpis?.problemBreakdown

  const resumoProblemas = breakdown
    ? [
        ['Nunca entregues', breakdown.neverDelivered.current],
        ['Erro no envio', breakdown.sendError.current],
        ['Callback recusado', breakdown.callbackFailed.current],
        ['WhatsApp travado', breakdown.wppFailed.current],
        ['WhatsApp pendente', breakdown.wppPending.current],
        ['API', breakdown.apiError.current]
      ]
        .filter(([, valor]) => Number(valor) > 0)
        .map(([rotulo, valor]) => `${rotulo} ${valor}`)
        .join(' · ')
    : undefined

  return (
    <SectionCard
      title="Integradores"
      onDetails={() => verDetalhes()}
      actions={
        <Segmented value={window} options={opcoes} onChange={setWindow} />
      }
    >
      <KpiItem
        label="Parceiros ativos"
        value={
          kpis
            ? `${kpis.activeIntegrators.current} / ${kpis.totalIntegrators}`
            : undefined
        }
        note={anterior(kpis?.activeIntegrators)}
        icon={<IconHeartHandshake size={21} />}
        tone="neutro"
        // loading={loadingIntegratorKpis}
        hint="Ver por parceiro"
        onClick={() => verDetalhes({ aba: 'parceiros' })}
      />
      <KpiItem
        label="Chamadas"
        value={kpis?.totalCallbacks.current}
        note={anterior(kpis?.totalCallbacks)}
        icon={<IconArrowUpRight size={21} />}
        tone="neutro"
        // loading={loadingIntegratorKpis}
        hint="Ver série temporal"
        onClick={() => verDetalhes({ aba: 'geral' })}
      />
      <KpiItem
        label="Sucesso"
        value={kpis?.successfulCallbacks.current}
        note={anterior(kpis?.successfulCallbacks)}
        icon={<IconCircleCheck size={21} />}
        tone="ok"
        // loading={loadingIntegratorKpis}
        hint="Ver por parceiro"
        onClick={() => verDetalhes({ aba: 'parceiros' })}
      />
      <KpiItem
        label="Falhas"
        value={kpis?.failedCallbacks.current}
        note={anterior(kpis?.failedCallbacks)}
        icon={<IconCircleX size={21} />}
        tone="critico"
        // loading={loadingIntegratorKpis}
        hint="Ver falhas de callback"
        onClick={() => verDetalhes({ aba: 'falhas', origem: 'outbound' })}
      />
      <KpiItem
        label="Taxa de sucesso"
        value={
          taxa !== undefined ? `${taxa.toLocaleString('pt-BR')} %` : undefined
        }
        note={anterior(kpis?.successRatePercent, ' %')}
        icon={<IconPercentage size={21} />}
        tone={toneTaxa}
        // loading={loadingIntegratorKpis}
        hint="Ver por parceiro"
        onClick={() => verDetalhes({ aba: 'parceiros' })}
      />
      <KpiItem
        label="Entregas"
        value={kpis?.totalDeliveries.current}
        note={anterior(kpis?.totalDeliveries)}
        icon={<IconTruckDelivery size={21} />}
        tone="neutro"
        // loading={loadingIntegratorKpis}
        hint="Ver entregas"
        onClick={() => verDetalhes({ aba: 'entregas' })}
      />
      <KpiItem
        label="Taxa de chamada da API"
        value={
          kpis
            ? `${kpis.apiRatePerMinute.current.toLocaleString('pt-BR')}/min`
            : undefined
        }
        note={
          kpis
            ? `pico: ${kpis.apiPeakPerMinute.current.toLocaleString('pt-BR')}/min`
            : undefined
        }
        icon={<IconGauge size={21} />}
        tone="neutro"
        // loading={loadingIntegratorKpis}
        hint="Ver API dos parceiros"
        onClick={() => verDetalhes({ aba: 'api' })}
      />
      <KpiItem
        label="Erros de API"
        value={kpis?.apiErrors.current}
        note={
          kpis
            ? `4xx ${kpis.apiErrors4xx.current} · 5xx ${kpis.apiErrors5xx.current}`
            : undefined
        }
        icon={<IconBug size={21} />}
        tone="critico"
        // loading={loadingIntegratorKpis}
        hint="Ver erros da API"
        onClick={() => verDetalhes({ aba: 'falhas', origem: 'inbound' })}
      />
      <KpiItem
        label="Registros problemáticos"
        value={kpis?.problemRecords.current}
        note={
          resumoProblemas ||
          (problemAgeMinutes
            ? `sem pendência acima de ${problemAgeMinutes} min`
            : undefined)
        }
        icon={<IconAlertTriangle size={21} />}
        tone="critico"
        // loading={loadingIntegratorKpis}
        hint="Ver o que está quebrado"
        onClick={() => verDetalhes({ aba: 'problemas' })}
      />
    </SectionCard>
  )
}

export { IntegradoresSection }
