import { useMemo } from 'react'
import type { TransactionIntervals } from '@/pages/condominiums/dashboard/types'
import {
  useServicesGetParkEvoBattery,
  useServicesGetParkEvoBrokerSeries,
  useServicesGetParkEvoDeliveryStats,
  useServicesGetParkEvoDevice,
  useServicesGetParkEvoDeviceQueues,
  useServicesGetParkEvoKeepaliveSeries,
  useServicesGetParkEvoLastStatus,
  useServicesGetParkEvoModulocker,
  useServicesGetParkEvoSimHistory,
  useServicesSearchParkEvoDeliveries
} from '../../services'
import {
  boxStatus,
  brokerHistory,
  contarQuedas,
  deviceAlerts,
  deviceVerdict,
  equipamentoDoStatus,
  numeroPorTag,
  parseReading,
  ultimoTesteBateria,
  type BoxStatus,
  type StatusBox
} from '../../helpers'
import type { StateChange, TimelineLane } from '../../components'

export const DIA_MS = 86_400_000

export const AGUARDANDO_RETIRADA = [
  'PICKUP_WAITING',
  'PICKUP_WAITING_LEGACY_SYNC_FAILED'
]

export interface BoxDaLeitura extends StatusBox {
  numero: number | null
  modulo: number
  status: BoxStatus
  deliveredAt: string | null
}

/**
 * @param serialNumber serial do Modulocker
 * @param dias janela do período, em dias
 * @param instante fim da janela, em ms; muda a cada atualização
 * @returns os dados do Modulocker e o que a tela deriva deles
 */
export const useDeviceConsoleData = (
  serialNumber: string,
  dias: number,
  instante: number
) => {
  const intervalo = `${dias}d` as TransactionIntervals
  const ate = useMemo(() => new Date(instante).toISOString(), [instante])
  const de = useMemo(
    () => new Date(instante - dias * DIA_MS).toISOString(),
    [instante, dias]
  )

  const device = useServicesGetParkEvoDevice(serialNumber, dias)
  const battery = useServicesGetParkEvoBattery(serialNumber, dias)
  const broker = useServicesGetParkEvoBrokerSeries(serialNumber, dias)
  const keepalive = useServicesGetParkEvoKeepaliveSeries(serialNumber, dias)
  const sim = useServicesGetParkEvoSimHistory(serialNumber, dias)
  const status = useServicesGetParkEvoLastStatus(serialNumber)
  const deliveries = useServicesGetParkEvoDeliveryStats(serialNumber, intervalo)
  const queues = useServicesGetParkEvoDeviceQueues(serialNumber)
  const cadastro = useServicesGetParkEvoModulocker(serialNumber)

  const vencendoBody = useMemo(
    () => ({
      filters: [
        { attribute: 'mlSN', operator: 'eq' as const, value: serialNumber },
        {
          attribute: 'fsmState',
          operator: 'in' as const,
          value: AGUARDANDO_RETIRADA
        },
        {
          attribute: 'expiresAt',
          operator: 'between' as const,
          value: [
            new Date(instante).toISOString(),
            new Date(instante + DIA_MS).toISOString()
          ]
        }
      ],
      order: { attribute: 'expiresAt', direction: 'asc' as const },
      limit: 1,
      offset: 0
    }),
    [serialNumber, instante]
  )
  const vencendo = useServicesSearchParkEvoDeliveries(vencendoBody)

  const atual = device.deviceData?.current
  const resumo = device.deviceData?.resumo

  const ultimoTeste = useMemo(
    () => ultimoTesteBateria(battery.batteryData),
    [battery.batteryData]
  )
  const alertas = useMemo(
    () => (atual ? deviceAlerts(atual, ultimoTeste) : []),
    [atual, ultimoTeste]
  )
  const veredito = useMemo(
    () => (atual ? deviceVerdict(atual, alertas) : null),
    [atual, alertas]
  )

  const cadencia = useMemo(
    () =>
      (keepalive.keepaliveSeries?.changes ?? [])
        .map((change) => change.cadenceSeconds)
        .find((value): value is number => typeof value === 'number') ?? null,
    [keepalive.keepaliveSeries]
  )
  const historicoBroker = useMemo(
    () => brokerHistory(broker.brokerSeries?.changes ?? []),
    [broker.brokerSeries]
  )
  const keepaliveFora = useMemo(
    () =>
      (keepalive.keepaliveSeries?.changes ?? []).filter(
        (change) => !change.alive
      ),
    [keepalive.keepaliveSeries]
  )

  const numeros = useMemo(
    () => numeroPorTag(cadastro.modulocker?.modules ?? []),
    [cadastro.modulocker]
  )
  const boxesDaLeitura = useMemo<BoxDaLeitura[]>(
    () =>
      (status.statusSnapshot?.payload?.boxes?.modules ?? []).flatMap((modulo) =>
        (modulo.boxes ?? []).map((box) => ({
          ...box,
          numero: numeros.get(box.tag) ?? null,
          modulo: modulo.slot,
          status: boxStatus(box),
          deliveredAt: box.delivery?.deliveredAt ?? null
        }))
      ),
    [status.statusSnapshot, numeros]
  )

  const energia = status.statusSnapshot?.payload?.power as
    | Record<string, unknown>
    | undefined
  const bateriaConectada =
    energia?.battery === 'connected'
      ? true
      : energia?.battery === 'disconnected'
        ? false
        : null

  const equipamento = useMemo(
    () =>
      equipamentoDoStatus(
        status.statusSnapshot?.payload as Record<string, unknown> | undefined
      ),
    [status.statusSnapshot]
  )

  const lanes = useMemo<TimelineLane[]>(() => {
    const leituras = [...device.historyData]
      .sort((a, b) => a.fetchedAt.localeCompare(b.fetchedAt))
      .reduce<StateChange[]>((mudancas, ponto) => {
        const anterior = mudancas.at(-1)
        if (anterior && anterior.on === ponto.responded) return mudancas
        return [
          ...mudancas,
          {
            occurredAt: ponto.fetchedAt,
            on: ponto.responded,
            previous: anterior ? anterior.on : null
          }
        ]
      }, [])

    return [
      {
        label: 'Online',
        ligado: 'online',
        desligado: 'offline',
        atual: atual?.online,
        changes: device.connectionsData.map((change) => ({
          occurredAt: change.occurredAt,
          on: change.connected,
          previous: change.previousConnected
        }))
      },
      {
        label: 'Broker',
        ligado: 'conectado',
        desligado: 'fora',
        atual: atual?.conectadoAoBroker,
        changes: (broker.brokerSeries?.changes ?? []).map((change) => ({
          occurredAt: change.occurredAt,
          on: change.connected,
          previous: change.previous
        }))
      },
      {
        label: 'Keepalive',
        ligado: 'com sinal',
        desligado: 'calado',
        atual: atual?.conectadoAoBroker ? atual.online : null,
        changes: (keepalive.keepaliveSeries?.changes ?? []).map((change) => ({
          occurredAt: change.occurredAt,
          on: change.alive,
          previous: change.previous
        }))
      },
      {
        label: 'Leitura',
        ligado: 'respondeu',
        desligado: 'falhou',
        changes: leituras
      }
    ]
  }, [
    device.historyData,
    device.connectionsData,
    broker.brokerSeries,
    keepalive.keepaliveSeries,
    atual
  ])

  const loading =
    device.loadingDevice ||
    battery.loadingBattery ||
    broker.loadingBrokerSeries ||
    keepalive.loadingKeepaliveSeries ||
    sim.loadingSimHistory ||
    status.loadingStatus ||
    deliveries.loadingDeliveryStats

  const refreshing =
    device.refreshingDevice ||
    battery.refreshingBattery ||
    broker.refreshingBrokerSeries ||
    keepalive.refreshingKeepaliveSeries ||
    sim.refreshingSimHistory ||
    status.refreshingStatus ||
    deliveries.refreshingDeliveryStats

  const refresh = () => {
    device.refreshDevice()
    battery.refreshBattery()
    broker.refreshBrokerSeries()
    keepalive.refreshKeepaliveSeries()
    sim.refreshSimHistory()
    status.refreshStatus()
    deliveries.refreshDeliveryStats()
    queues.refreshQueues()
    cadastro.refreshModulocker()
  }

  return {
    serialNumber,
    dias,
    de,
    ate,
    device,
    battery,
    broker,
    keepalive,
    sim,
    status,
    deliveries,
    queues,
    cadastro,
    vencendo,
    vencendoBody,
    atual,
    resumo,
    ultimoTeste,
    alertas,
    veredito,
    cadencia,
    historicoBroker,
    quedas: contarQuedas(broker.brokerSeries?.changes ?? []),
    keepaliveFora,
    boxesDaLeitura,
    bateriaConectada,
    tensaoBateria: parseReading(energia?.vbat),
    correnteCarga: parseReading(energia?.icharge),
    equipamento,
    lanes,
    loading,
    refreshing,
    refresh
  }
}

export type DeviceConsoleData = ReturnType<typeof useDeviceConsoleData>
