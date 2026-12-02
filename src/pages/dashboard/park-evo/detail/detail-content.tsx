import type { ReactNode } from 'react'
import { IconAlertTriangle } from '@tabler/icons-react'
import {
  DataTable,
  EmptyState,
  type DataTableColumn
} from '@/components/common'
import type { SearchFilter } from '@/pages/dashboard/types'
import { BOX_STATUS_LABEL, formatDateTime, type BoxStatus } from '../helpers'
import {
  alertColumns,
  batteryTestColumns,
  boxColumns,
  BoxesPanel,
  brokerHistoryColumns,
  DeliveriesPanel,
  keepaliveColumns,
  QueueIndicatorDetail,
  statusFailureColumns
} from './components'
import { numero } from './helpers'
import {
  AGUARDANDO_RETIRADA,
  type BoxDaLeitura,
  type DeviceConsoleData
} from './hooks/use-device-console-data'

export interface DetailContent {
  titulo: string
  subtitulo?: string
  largura?: number
  conteudo: ReactNode
}

const FALHAS = [
  'DELIVERY_DOOR_ERROR',
  'PICKUP_DOOR_ERROR',
  'PICKUP_TAMPERED',
  'DELIVERY_NOTIFY_RESIDENT_FAILED',
  'PICKUP_EXPIRED'
]

/** Largura da tabela do indicador mais as margens do modal. */
const QUEUE_DETAIL_WIDTH = 1160

const STATUS_DO_DETALHE: Record<string, BoxStatus> = {
  livres: 'livre',
  abertos: 'aberto',
  offline: 'offline'
}

const tabela = <T,>(
  colunas: DataTableColumn<T>[],
  linhas: T[],
  chave: (row: T, index: number) => string,
  vazio: string
) =>
  linhas.length ? (
    <DataTable
      columns={colunas}
      data={linhas}
      getRowKey={chave}
      minWidth={0}
      paginated={linhas.length > 20}
    />
  ) : (
    <EmptyState message={vazio} icon={<IconAlertTriangle size={32} />} />
  )

const porNumero = (a: BoxDaLeitura, b: BoxDaLeitura) =>
  (a.numero ?? a.tag) - (b.numero ?? b.tag)

/**
 * @param data dados do Modulocker
 * @param key valor de `?detalhe=`
 * @returns título e conteúdo do modal; `null` para chave desconhecida
 */
export const detailContent = (
  data: DeviceConsoleData,
  key: string | null
): DetailContent | null => {
  if (!key) return null

  const { serialNumber, dias, de, status } = data
  const leitura = status.statusSnapshot
    ? `Leitura de ${formatDateTime(status.statusSnapshot.fetchedAt)}`
    : 'Sem leitura de status disponível'

  const aguardando: SearchFilter = {
    attribute: 'fsmState',
    operator: 'in',
    value: AGUARDANDO_RETIRADA
  }

  const entregas = (
    filtros: SearchFilter[],
    vazio: string,
    ordem?: { attribute: string; direction: 'asc' | 'desc' }
  ) => (
    <DeliveriesPanel
      serialNumber={serialNumber}
      filters={filtros}
      order={ordem}
      emptyMessage={vazio}
    />
  )

  if (key.startsWith('fila-')) {
    const indicador = data.queues.queues.find(
      (item) => item.key === key.slice(5)
    )
    return indicador
      ? {
          titulo: indicador.title,
          subtitulo: indicador.description,
          largura: QUEUE_DETAIL_WIDTH,
          conteudo: (
            <QueueIndicatorDetail
              indicator={indicador}
              onChanged={() => data.queues.refreshQueues()}
            />
          )
        }
      : null
  }

  if (key === 'violados')
    return {
      titulo: 'Boxes violados',
      subtitulo: `${leitura}; selecione os boxes para normalizar`,
      conteudo: (
        <BoxesPanel
          serialNumber={serialNumber}
          boxes={data.boxesDaLeitura
            .filter((box) => box.status === 'violado')
            .sort(porNumero)}
        />
      )
    }

  const statusDoBox = STATUS_DO_DETALHE[key]
  if (statusDoBox)
    return {
      titulo: `Boxes: ${BOX_STATUS_LABEL[statusDoBox].toLowerCase()}`,
      subtitulo: leitura,
      conteudo: tabela(
        boxColumns,
        data.boxesDaLeitura
          .filter((box) => box.status === statusDoBox)
          .sort(porNumero),
        (row) => String(row.tag),
        'Nenhum box nesse estado na última leitura'
      )
    }

  const reprovados = data.battery.batteryData.filter(
    (teste) => !teste.passed
  ).length

  const conteudos: Record<string, () => DetailContent> = {
    broker: () => ({
      titulo: 'Conexão com o broker',
      subtitulo: `Mudanças de estado nos últimos ${dias} dias`,
      conteudo: tabela(
        brokerHistoryColumns,
        data.historicoBroker,
        (row) => row.occurredAt,
        'Sem mudança de conexão no período'
      )
    }),
    keepalive: () => ({
      titulo: 'Keepalive',
      subtitulo: data.cadencia
        ? `Mudanças de estado no período; cadência observada de ${data.cadencia} s`
        : 'Mudanças de estado no período',
      conteudo: tabela(
        keepaliveColumns,
        [...(data.keepalive.keepaliveSeries?.changes ?? [])].reverse(),
        (row) => row.occurredAt,
        'Sem mudança de keepalive no período'
      )
    }),
    perdidos: () => ({
      titulo: 'Keepalive fora da janela de validade',
      subtitulo: 'Vezes em que o keepalive parou de chegar no período',
      conteudo: tabela(
        keepaliveColumns,
        [...data.keepaliveFora].reverse(),
        (row) => row.occurredAt,
        'O keepalive não saiu da janela no período'
      )
    }),
    quedas: () => ({
      titulo: 'Quedas do broker',
      subtitulo: 'Desconexões no período e quanto tempo cada uma durou',
      conteudo: tabela(
        brokerHistoryColumns,
        data.historicoBroker.filter((row) => !row.connected),
        (row) => row.occurredAt,
        'Sem queda no período'
      )
    }),
    leitura: () => ({
      titulo: 'Falhas de leitura de status',
      subtitulo: 'Últimas leituras que o equipamento não respondeu',
      conteudo: tabela(
        statusFailureColumns,
        data.device.deviceData?.ultimosErros ?? [],
        (row, index) => `${row.occurredAt}-${index}`,
        'Nenhuma falha registrada'
      )
    }),
    alarmes: () => ({
      titulo: 'Alarmes ativos',
      subtitulo: 'Situações da última leitura, com os limites da visão geral',
      conteudo: tabela(
        alertColumns,
        data.alertas,
        (row) => row.chave,
        'Nenhum alarme ativo'
      )
    }),
    aguardando: () => ({
      titulo: 'Encomendas no armário',
      subtitulo: 'Aguardando retirada, das mais recentes às mais antigas',
      conteudo: entregas([aguardando], 'Nenhuma encomenda aguardando retirada')
    }),
    antigas: () => ({
      titulo: 'Encomendas mais antigas no armário',
      subtitulo: 'Aguardando retirada, das mais antigas às mais recentes',
      conteudo: entregas(
        [aguardando],
        'Nenhuma encomenda aguardando retirada',
        { attribute: 'createdAt', direction: 'asc' }
      )
    }),
    vencendo: () => ({
      titulo: 'Encomendas que vencem em 24 h',
      subtitulo: 'Aguardando retirada, com prazo até amanhã neste horário',
      conteudo: entregas(
        data.vencendoBody.filters.slice(1),
        'Nenhuma encomenda vence nas próximas 24 h',
        { attribute: 'expiresAt', direction: 'asc' }
      )
    }),
    falhas: () => ({
      titulo: 'Encomendas com falha',
      subtitulo: `Falha de porta, violação, vencimento ou notificação nos últimos ${dias} dias`,
      conteudo: entregas(
        [
          { attribute: 'fsmState', operator: 'in', value: FALHAS },
          { attribute: 'updatedAt', operator: 'gte', value: de }
        ],
        'Nenhuma falha no período'
      )
    }),
    bateria: () => ({
      titulo: 'Testes de bateria',
      subtitulo: `${numero(data.battery.batteryData.length)} teste(s) nos últimos ${dias} dias${reprovados ? `, ${numero(reprovados)} reprovado(s)` : ''}`,
      conteudo: tabela(
        batteryTestColumns,
        [...data.battery.batteryData].sort((a, b) => b.at.localeCompare(a.at)),
        (row) => row.at,
        'Nenhum teste de bateria no período'
      )
    })
  }

  return conteudos[key]?.() ?? null
}
