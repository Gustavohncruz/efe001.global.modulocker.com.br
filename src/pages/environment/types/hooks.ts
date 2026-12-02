export interface IHookRoute {
  id: string
  arg: string
  sendToQueue: boolean
  queue: string | null
  exchange: string | null
  routingKey: string | null
  useHeader: boolean
  headerName: string | null
  hasHeaderValue: boolean
  state: string
  createdAt: string
  updatedAt: string
}

export interface IHookRoutePayload {
  arg: string
  sendToQueue: boolean
  queue?: string
  exchange?: string
  routingKey?: string
  useHeader: boolean
  headerName?: string
  headerValue?: string
}

export interface IHookCall {
  id: string
  createdAt: string
  from: string
  arg: string | null
  settingId: string | null
  data: unknown
}

export interface IHookCallList {
  total: number
  items: IHookCall[]
}

export interface IHookCallFilters {
  arg?: string
  from?: string
  to?: string
  offset: number
  limit: number
}

export interface IHookRouteStats {
  id: string
  arg: string
  lastAt: string | null
  last24h: number
  last7d: number
}

export interface IHookHourly {
  arg: string
  hour: string
  count: number
}

export interface IHookStats {
  generatedAt: string
  routes: IHookRouteStats[]
  hourly: IHookHourly[]
}
