import type { KpiTone } from '@/pages/dashboard/components'
import type {
  IHookRoute,
  IHookRoutePayload,
  IHookRouteStats,
  IHookStats
} from '@/pages/environment/types'

export interface HookRouteRow extends IHookRoute {
  inboundUrl: string
  lastAt: string | null
  last24h: number
  last7d: number
}

export interface HookRouteFormValues {
  arg: string
  sendToQueue: boolean
  exchange: string
  routingKey: string
  queue: string
  useHeader: boolean
  headerName: string
  headerValue: string
}

export type HookKpiKey = 'routes' | 'calls24h' | 'calls7d' | 'silent'

export interface HookKpi {
  key: HookKpiKey
  label: string
  value: number
  note?: string
  tone: KpiTone
}

/**
 * @param routes rotas de entrada
 * @param stats estatísticas por rota; rota sem linha nelas fica zerada
 * @param inboundUrl monta a URL que o provedor chama a partir do nome da rota
 * @returns uma linha por rota, ordenada pelo nome
 */
export const routeRows = (
  routes: IHookRoute[],
  stats: IHookStats | undefined,
  inboundUrl: (arg: string) => string
): HookRouteRow[] => {
  const byId = new Map<string, IHookRouteStats>(
    (stats?.routes ?? []).map((route) => [route.id, route])
  )

  return [...routes]
    .sort((a, b) => a.arg.localeCompare(b.arg))
    .map((route) => {
      const routeStats = byId.get(route.id)
      return {
        ...route,
        inboundUrl: inboundUrl(route.arg),
        lastAt: routeStats?.lastAt ?? null,
        last24h: routeStats?.last24h ?? 0,
        last7d: routeStats?.last7d ?? 0
      }
    })
}

/**
 * @param rows linhas da tabela de rotas
 * @returns os indicadores do topo, na ordem de exibição
 */
export const hookKpis = (rows: HookRouteRow[]): HookKpi[] => {
  const silent = rows.filter((row) => row.last7d === 0).length
  const sum = (key: 'last24h' | 'last7d') =>
    rows.reduce((total, row) => total + row[key], 0)

  return [
    {
      key: 'routes',
      label: 'Rotas de entrada',
      value: rows.length,
      tone: 'neutro'
    },
    {
      key: 'calls24h',
      label: 'Chamadas em 24 h',
      value: sum('last24h'),
      tone: 'neutro'
    },
    {
      key: 'calls7d',
      label: 'Chamadas em 7 dias',
      value: sum('last7d'),
      tone: 'neutro'
    },
    {
      key: 'silent',
      label: 'Sem chamada em 7 dias',
      value: silent,
      note: silent ? 'rotas sem tráfego recente' : undefined,
      tone: 'atencao'
    }
  ]
}

/**
 * @param stats estatísticas com a série por hora
 * @returns as 24 horas até `generatedAt` como rótulos "HH:00" e uma série por rota que teve chamada
 */
export const hourlySeries = (stats?: IHookStats) => {
  if (!stats) return { labels: [] as string[], series: [] }

  const end = new Date(stats.generatedAt)
  end.setMinutes(0, 0, 0)
  const hours = Array.from({ length: 24 }, (_, index) => {
    const hour = new Date(end)
    hour.setHours(end.getHours() - 23 + index)
    return hour
  })

  const args = [...new Set(stats.hourly.map((point) => point.arg))].sort()
  const counts = new Map(
    stats.hourly.map((point) => [
      `${point.arg}|${new Date(point.hour).getTime()}`,
      point.count
    ])
  )

  return {
    labels: hours.map(
      (hour) => `${String(hour.getHours()).padStart(2, '0')}:00`
    ),
    series: args.map((arg) => ({
      name: arg,
      data: hours.map((hour) => counts.get(`${arg}|${hour.getTime()}`) ?? 0)
    }))
  }
}

/**
 * @param route rota em edição; ausente na criação
 * @returns os valores iniciais do formulário; o token gravado nunca volta da API, então começa vazio
 */
export const routeFormValues = (route?: IHookRoute): HookRouteFormValues => ({
  arg: route?.arg ?? '',
  sendToQueue: route?.sendToQueue ?? true,
  exchange: route?.exchange ?? '',
  routingKey: route?.routingKey ?? '',
  queue: route?.queue ?? '',
  useHeader: route?.useHeader ?? false,
  headerName: route?.headerName ?? '',
  headerValue: ''
})

/**
 * @param values valores do formulário
 * @param editing `true` na edição: token vazio é omitido para manter o gravado
 * @returns o corpo do POST/PUT de `/callbacksettings`
 */
export const toRoutePayload = (
  values: HookRouteFormValues,
  editing: boolean
): IHookRoutePayload => {
  const headerValue = values.headerValue.trim()

  return {
    arg: values.arg.trim(),
    sendToQueue: values.sendToQueue,
    ...(values.sendToQueue && {
      exchange: values.exchange.trim(),
      routingKey: values.routingKey.trim(),
      ...(values.queue.trim() && { queue: values.queue.trim() })
    }),
    useHeader: values.useHeader,
    ...(values.useHeader && { headerName: values.headerName.trim() }),
    ...((headerValue || !editing) && { headerValue })
  }
}
