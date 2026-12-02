import type { FC } from 'react'
import { useTheme } from '@/theme'
import type { IIntegratorKpis, IKpiPair } from '@/pages/integrators/types'
import { dataHora, numero } from '../helpers'

interface OverviewKpisProps {
  kpis?: IIntegratorKpis['kpis']
  /** Período medido e período de comparação, como o backend os recortou. */
  range?: { from: string; to: string }
  previousRange?: { from: string; to: string }
  loading?: boolean
}

interface Item {
  label: string
  value: string
  note?: string
}

/** Variação contra a janela anterior — o `previous` do par nunca é decorativo. */
const variacao = (pair?: IKpiPair, sufixo = '') => {
  if (!pair) return undefined

  const delta = pair.current - pair.previous
  const sinal = delta > 0 ? '+' : ''

  return `anterior ${numero(pair.previous)}${sufixo} · ${sinal}${numero(delta)}${sufixo}`
}

/**
 * Os indicadores do `/kpis` que nenhum tile do dashboard mostra: o bloco de
 * WhatsApp, o volume de entrada da API e o período efetivamente medido.
 *
 * Não faz requisição própria — consome os KPIs que a página já buscou, como
 * manda o contrato do painel (tudo de `/kpis`, numa chamada só).
 */
const OverviewKpis: FC<OverviewKpisProps> = ({
  kpis,
  range,
  previousRange,
  loading
}) => {
  const { theme } = useTheme()

  const itens: Item[] = kpis
    ? [
        {
          label: 'WhatsApp enviados',
          value: numero(kpis.whatsappTotal.current),
          note: variacao(kpis.whatsappTotal)
        },
        {
          label: 'WhatsApp entregues',
          value: numero(kpis.whatsappDelivered.current),
          note: variacao(kpis.whatsappDelivered)
        },
        {
          label: 'WhatsApp bloqueados/falhos',
          value: numero(kpis.whatsappFailedOrBlocked.current),
          note: variacao(kpis.whatsappFailedOrBlocked)
        },
        {
          label: 'WhatsApp pendentes',
          value: numero(kpis.whatsappPending.current),
          note: variacao(kpis.whatsappPending)
        },
        {
          label: 'Requisições recebidas',
          value: numero(kpis.apiRequests.current),
          note: `pico ${numero(kpis.apiPeakPerMinute.current)}/min`
        },
        {
          label: 'Latência p95',
          value: `${numero(kpis.apiLatencyP95Ms.current)} ms`,
          note: variacao(kpis.apiLatencyP95Ms, ' ms')
        }
      ]
    : []

  if (loading && !kpis) {
    return (
      <div
        className="rounded-xl animate-pulse"
        style={{ height: 96, backgroundColor: theme.border.secondary }}
      />
    )
  }

  if (!kpis) return null

  return (
    <div
      className="flex flex-col gap-3 rounded-xl border p-4"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex flex-row flex-wrap items-baseline justify-between gap-2">
        <span
          className="text-xs font-semibold uppercase tracking-wide"
          style={{ color: theme.text.opacity }}
        >
          WhatsApp e API na janela
        </span>

        {/* O intervalo vem do backend justamente para a tela não recalcular a
            janela por conta própria. */}
        {range && (
          <span className="text-[11px]" style={{ color: theme.text.opacity }}>
            {dataHora(range.from)} → {dataHora(range.to)}
            {previousRange &&
              ` · comparado com ${dataHora(previousRange.from)} → ${dataHora(
                previousRange.to
              )}`}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {itens.map((item) => (
          <div key={item.label} className="flex flex-col gap-0.5">
            <span
              className="text-[11px] uppercase tracking-wide"
              style={{ color: theme.text.opacity }}
            >
              {item.label}
            </span>
            <span
              className="text-lg font-semibold tabular-nums"
              style={{ color: theme.text.primary }}
            >
              {item.value}
            </span>
            {!!item.note && (
              <span
                className="text-[11px]"
                style={{ color: theme.text.opacity }}
              >
                {item.note}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export { OverviewKpis }
