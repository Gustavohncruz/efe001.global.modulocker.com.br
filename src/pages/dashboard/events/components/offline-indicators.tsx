import { type FC, useMemo } from 'react'
import { IconHistory, IconHourglass, IconWifiOff } from '@tabler/icons-react'
import { useTheme } from '@/theme'
// Import direto dos arquivos: o barrel de park-health arrasta a página de
// versões e, com ela, o provider de MQTT.
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import type { IEventsResponse } from '../../types'
import {
  FAIXA_CRITICA,
  FAIXA_ROTULO,
  FAIXAS_ORDEM,
  type FaixaTempo,
  formatarDuracao,
  rankingCondominios,
  rankingRecorrentes,
  resumirOffline,
} from '../helpers'
import { OfflineRankings } from './offline-rankings'

interface OfflineIndicatorsProps {
  eventos: IEventsResponse[]
  /** "Agora" da tela — o mesmo usado para filtrar a lista abaixo. */
  referencia: Date
  loading?: boolean
  faixa: FaixaTempo | null
  onFaixaChange: (faixa: FaixaTempo | null) => void
}

/**
 * Painel de leitura do parque offline, acima da lista.
 *
 * Tudo aqui é conta sobre a resposta que a tela já busca (`GET
 * /faultyml/offline` devolve a lista inteira) — nenhuma requisição a mais, e
 * os números batem com a tabela por construção.
 */
const OfflineIndicators: FC<OfflineIndicatorsProps> = ({
  eventos,
  referencia,
  loading,
  faixa,
  onFaixaChange,
}) => {
  const { theme } = useTheme()

  const resumo = useMemo(
    () => resumirOffline(eventos, referencia),
    [eventos, referencia],
  )
  const condominios = useMemo(
    () => rankingCondominios(eventos, referencia),
    [eventos, referencia],
  )
  const recorrentes = useMemo(() => rankingRecorrentes(eventos), [eventos])

  const percentual = (quantidade: number) =>
    resumo.total
      ? `${Math.round((quantidade / resumo.total) * 100)}% do total`
      : '—'

  return (
    <div className="flex flex-col gap-6 w-full mb-4">
      <SectionCard title="Panorama" colunas={3}>
        <KpiItem
          label="Equipamentos fora"
          value={resumo.total}
          note={
            resumo.semData ? `${resumo.semData} sem data do início` : undefined
          }
          icon={<IconWifiOff size={22} />}
          tone="critico"
          loading={loading}
        />
        <KpiItem
          label="Tempo mediano fora"
          value={
            resumo.medianaHoras === null
              ? '—'
              : formatarDuracao(resumo.medianaHoras)
          }
          note="metade está fora há mais que isso"
          icon={<IconHourglass size={22} />}
          tone="atencao"
          loading={loading}
        />
        <KpiItem
          label="Fora há mais tempo"
          value={resumo.pior ? formatarDuracao(resumo.pior.horas) : '—'}
          note={
            resumo.pior
              ? `${resumo.pior.evento.mlSn || `#${resumo.pior.evento.mlId}`}${
                  resumo.pior.evento.condo
                    ? ` · ${resumo.pior.evento.condo}`
                    : ''
                }`
              : undefined
          }
          icon={<IconHistory size={22} />}
          tone="critico"
          loading={loading}
        />
      </SectionCard>

      <SectionCard
        title="Tempo sem comunicação"
        colunas={5}
        badge={faixa ? `Filtrando: ${FAIXA_ROTULO[faixa]}` : undefined}
        actions={
          faixa ? (
            <button
              onClick={() => onFaixaChange(null)}
              className="shrink-0 text-xs font-medium border-0 bg-transparent cursor-pointer"
              style={{ color: theme.decoration.main }}
            >
              Limpar
            </button>
          ) : undefined
        }
      >
        {FAIXAS_ORDEM.map((item) => {
          const quantidade = resumo.porFaixa[item]
          return (
            <KpiItem
              key={item}
              label={FAIXA_ROTULO[item]}
              value={quantidade}
              note={percentual(quantidade)}
              hint={faixa === item ? 'Filtrando · limpar' : 'Filtrar a lista'}
              tone={FAIXA_CRITICA[item] ? 'critico' : 'atencao'}
              loading={loading}
              onClick={() => onFaixaChange(faixa === item ? null : item)}
            />
          )
        })}
      </SectionCard>

      <SectionCard title="Onde se concentra" colunas={2}>
        <OfflineRankings condominios={condominios} recorrentes={recorrentes} />
      </SectionCard>
    </div>
  )
}

export { OfflineIndicators }
