import type { FC, ReactNode } from 'react'
import { IconBuildingCommunity, IconRepeat } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import type { IEventsResponse } from '../../types'
import { formatarDuracao, type RankingCondominio } from '../helpers'

interface PainelProps {
  titulo: string
  icone: ReactNode
  vazio: string
  temItens: boolean
  children: ReactNode
}

const Painel: FC<PainelProps> = ({
  titulo,
  icone,
  vazio,
  temItens,
  children,
}) => {
  const { theme } = useTheme()

  return (
    <div
      className="text-left rounded-[13px] p-3.5 border"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary,
      }}
    >
      <div className="flex flex-row items-center gap-2 mb-3">
        <span className="grid place-items-center" style={{ color: theme.text.opacity }}>
          {icone}
        </span>
        <span
          className="text-[11px] font-medium uppercase tracking-wide"
          style={{ color: theme.text.opacity }}
        >
          {titulo}
        </span>
      </div>

      {temItens ? (
        <div className="flex flex-col gap-2">{children}</div>
      ) : (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {vazio}
        </span>
      )}
    </div>
  )
}

interface LinhaProps {
  titulo: string
  detalhe: string
  valor: string
}

const Linha: FC<LinhaProps> = ({ titulo, detalhe, valor }) => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-row items-baseline justify-between gap-3">
      <div className="min-w-0">
        <span
          className="block text-[13px] font-medium truncate"
          style={{ color: theme.text.primary }}
        >
          {titulo}
        </span>
        <span className="text-[11px]" style={{ color: theme.text.opacity }}>
          {detalhe}
        </span>
      </div>
      <span
        className="shrink-0 text-[13px] font-semibold tabular-nums"
        style={{ color: theme.text.primary }}
      >
        {valor}
      </span>
    </div>
  )
}

interface OfflineRankingsProps {
  condominios: RankingCondominio[]
  recorrentes: IEventsResponse[]
}

/**
 * Onde o problema se concentra: por endereço e por reincidência. São as duas
 * leituras que a lista crua não dá — um condomínio com vários equipamentos
 * fora é link ou energia do local, e um equipamento que cai toda hora é outro
 * defeito, com outro dono.
 */
const OfflineRankings: FC<OfflineRankingsProps> = ({
  condominios,
  recorrentes,
}) => (
  <>
    <Painel
      titulo="Condomínios com mais equipamentos fora"
      icone={<IconBuildingCommunity size={18} />}
      vazio="Nenhum condomínio com mais de um equipamento fora."
      temItens={condominios.length > 0}
    >
      {condominios.map((item) => (
        <Linha
          key={item.condo}
          titulo={item.condo.toUpperCase()}
          detalhe={
            item.maiorHoras === null
              ? 'sem data do início'
              : `o mais antigo há ${formatarDuracao(item.maiorHoras)}`
          }
          valor={`${item.total}`}
        />
      ))}
    </Painel>

    <Painel
      titulo="Quem mais oscilou"
      icone={<IconRepeat size={18} />}
      vazio="Nenhum equipamento com mais de uma queda registrada."
      temItens={recorrentes.length > 0}
    >
      {recorrentes.map((evento) => (
        <Linha
          key={`${evento.mlId}-${evento.mlSn}`}
          titulo={evento.mlSn || `#${evento.mlId}`}
          detalhe={evento.condo ? evento.condo.toUpperCase() : `#${evento.mlId}`}
          valor={`${evento.eventsCount} quedas`}
        />
      ))}
    </Painel>
  </>
)

export { OfflineRankings }
