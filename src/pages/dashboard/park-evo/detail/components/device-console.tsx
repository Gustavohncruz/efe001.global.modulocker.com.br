import { useEffect, useState, type FC } from 'react'
import { CodeValue, RefreshButton, Segmented } from '@/components/common'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import { useTheme, withAlpha } from '@/theme'
import { formatAge, formatSince, versionLabel } from '../../helpers'
import type { DeviceConsoleData } from '../hooks/use-device-console-data'
import type { DeviceTab } from '../hooks/use-device-tab'
import { numero, simNao, tomDeEstado } from '../helpers'
import { toneColor } from './tone-color'

export type Janela = '7' | '14' | '30'

const JANELAS: { value: Janela; label: string }[] = [
  { value: '7', label: '7 dias' },
  { value: '14', label: '14 dias' },
  { value: '30', label: '30 dias' }
]

const hora = (ms: number, segundos = false) =>
  new Date(ms).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    ...(segundos ? { second: '2-digit' } : {})
  })

const Relogio: FC = () => {
  const { theme } = useTheme()
  const [agora, setAgora] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setAgora(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <span
      className="font-mono text-[22px] font-bold tabular-nums"
      style={{ color: theme.text.primary }}
    >
      {hora(agora, true)}
    </span>
  )
}

interface DeviceConsoleProps {
  data: DeviceConsoleData
  janela: Janela
  instante: number
  onJanela: (janela: Janela) => void
  onRefresh: () => void
  onDetail: (key: string) => void
  onTab: (tab: DeviceTab) => void
}

const DeviceConsole: FC<DeviceConsoleProps> = ({
  data,
  janela,
  instante,
  onJanela,
  onRefresh,
  onDetail,
  onTab
}) => {
  const { theme } = useTheme()
  const { atual, resumo, veredito, alertas, equipamento, device } = data

  const corDoVeredito = veredito
    ? toneColor(theme, veredito.tone)
    : theme.text.opacity

  const identificacao = [
    equipamento.apk ??
      (atual?.appVersion ? versionLabel(atual.appVersion) : null),
    equipamento.android.versao ? `Android ${equipamento.android.versao}` : null,
    [equipamento.hardware.fabricante, equipamento.hardware.modelo]
      .filter(Boolean)
      .join(' ') || null
  ].filter(Boolean)

  const comLista = (chave: string, tem: boolean) =>
    tem ? { onClick: () => onDetail(chave), hint: 'Detalhes' } : {}

  return (
    <div className="flex flex-col gap-4">
      <div
        className="grid overflow-hidden rounded-[13px] border lg:grid-cols-[auto_minmax(0,1fr)_auto]"
        style={{
          backgroundColor: theme.background.secondary,
          borderColor: theme.border.secondary
        }}
      >
        <button
          type="button"
          onClick={() => onDetail('alarmes')}
          disabled={!alertas.length}
          className="flex min-w-[230px] items-center gap-3 px-5 py-4 text-left"
          style={{
            backgroundColor: withAlpha(corDoVeredito, 0.1),
            cursor: alertas.length ? 'pointer' : 'default'
          }}
        >
          <span
            aria-hidden
            className="h-4 w-4 shrink-0 rounded-full"
            style={{
              backgroundColor: corDoVeredito,
              boxShadow: `0 0 0 4px ${withAlpha(corDoVeredito, 0.22)}`
            }}
          />
          <span className="flex flex-col gap-0.5">
            <span
              className="font-mono text-[15px] font-extrabold tracking-[0.08em] uppercase"
              style={{ color: corDoVeredito }}
            >
              {veredito?.titulo ?? 'Carregando'}
            </span>
            {veredito && (
              <span
                className="max-w-[260px] text-xs leading-snug"
                style={{ color: theme.text.opacity }}
              >
                {veredito.detalhe}
              </span>
            )}
          </span>
        </button>

        <div className="flex min-w-0 flex-col justify-center gap-2 px-5 py-3">
          <div
            className="m-0 text-4xl leading-tight font-extrabold uppercase"
            style={{ color: theme.text.primary }}
          >
            {device.deviceData?.device.ownerDescription ?? data.serialNumber}
          </div>
          <div
            className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12.5px]"
            style={{ color: theme.text.opacity }}
          >
            <div className="flex flex-col">
              {device.deviceData?.device.description && (
                <span
                  className="font-bold tracking-wide"
                  style={{ color: theme.text.primary }}
                >
                  {device.deviceData.device.description}
                </span>
              )}

              <CodeValue valueType="copy">{data.serialNumber}</CodeValue>
              <div className="flex">
                {identificacao.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>
          </div>
          {alertas.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {alertas.slice(0, 3).map((alerta) => {
                const cor = toneColor(theme, alerta.tone)
                return (
                  <button
                    key={alerta.chave}
                    type="button"
                    onClick={() => onDetail('alarmes')}
                    className="cursor-pointer rounded border px-2 py-0.5 font-mono text-[11px]"
                    style={{
                      color: cor,
                      borderColor: withAlpha(cor, 0.45),
                      backgroundColor: withAlpha(cor, 0.1)
                    }}
                  >
                    {alerta.titulo}
                  </button>
                )
              })}
              {alertas.length > 3 && (
                <button
                  type="button"
                  onClick={() => onDetail('alarmes')}
                  className="cursor-pointer rounded border px-2 py-0.5 font-mono text-[11px]"
                  style={{
                    color: theme.text.opacity,
                    borderColor: theme.border.secondary
                  }}
                >
                  +{alertas.length - 3} alarmes
                </button>
              )}
            </div>
          )}
        </div>

        <div
          className="flex flex-col items-start justify-between gap-2 border-t px-5 py-3 lg:items-end lg:border-t-0 lg:border-l"
          style={{ borderColor: theme.border.secondary }}
        >
          <Relogio />
          <span
            className="font-mono text-[11px]"
            style={{ color: theme.text.opacity }}
          >
            dados de {new Date(data.de).toLocaleDateString('pt-BR')} a{' '}
            {new Date(data.ate).toLocaleDateString('pt-BR')} · atualizado{' '}
            {hora(instante)}
          </span>
          <div className="flex items-center gap-2">
            <Segmented<Janela>
              value={janela}
              options={JANELAS}
              onChange={onJanela}
            />
            <RefreshButton
              onClick={onRefresh}
              loading={data.loading || data.refreshing}
            />
          </div>
        </div>
      </div>

      <SectionCard title="Agora" colunas={6}>
        <KpiItem
          label="Broker"
          value={simNao(atual?.conectadoAoBroker, 'Conectado', 'Desconectado')}
          tone={tomDeEstado(
            atual?.conectadoAoBroker,
            atual?.conectadoAoBroker === false,
            'critico'
          )}
          loading={data.device.loadingDetail}
          note={
            data.historicoBroker[0]
              ? `desde ${formatSince(data.historicoBroker[0].occurredAt)}`
              : `sem mudança em ${data.dias} dias`
          }
          {...comLista('broker', data.historicoBroker.length > 0)}
        />
        <KpiItem
          label="Keepalive"
          value={
            atual?.keepaliveEm
              ? formatSince(atual.keepaliveEm)
              : simNao(atual?.online, 'Conectado', 'Desconectado')
          }
          tone={tomDeEstado(atual?.online, atual?.online === false, 'critico')}
          loading={data.device.loadingDetail}
          note={data.cadencia ? `cadência ${data.cadencia} s` : undefined}
          {...comLista(
            'keepalive',
            !!data.keepalive.keepaliveSeries?.changes.length
          )}
        />
        <KpiItem
          label="Leitura de status"
          value={atual ? formatAge(atual.ageSeconds) : '-'}
          tone={
            atual?.semObservacao
              ? 'critico'
              : tomDeEstado(
                  atual?.respondeu,
                  atual?.respondeu === false,
                  'atencao'
                )
          }
          loading={data.device.loadingDetail}
          note={
            resumo
              ? `${numero(resumo.disponibilidadePercent)}% respondidas`
              : undefined
          }
          {...comLista(
            'leitura',
            !!data.device.deviceData?.ultimosErros.length
          )}
        />
        <KpiItem
          label="Livres"
          value={
            atual?.boxesDisponiveis != null && atual.boxesTotal != null
              ? `${numero(atual.boxesDisponiveis)} / ${numero(atual.boxesTotal)}`
              : '-'
          }
          loading={data.device.loadingDetail}
          note={
            atual?.encomendasAtivas != null
              ? `${numero(atual.encomendasAtivas)} encomenda(s) no armário`
              : undefined
          }
          onClick={() => onTab('armario')}
          hint="Armário"
        />
        <KpiItem
          label="Violados"
          value={atual?.boxesViolados ?? '-'}
          tone="critico"
          loading={data.device.loadingDetail}
          {...comLista('violados', !!atual?.boxesViolados)}
        />
        <KpiItem
          label="Porta aberta"
          value={atual?.boxesAbertos ?? '-'}
          tone="atencao"
          loading={data.device.loadingDetail}
          note={
            atual?.boxesOffline
              ? `${numero(atual.boxesOffline)} box(es) offline`
              : undefined
          }
          {...comLista('abertos', !!atual?.boxesAbertos)}
        />
      </SectionCard>
    </div>
  )
}

export { DeviceConsole }
