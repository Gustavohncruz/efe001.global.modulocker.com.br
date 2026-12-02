/* eslint-disable @typescript-eslint/no-explicit-any */

export type HttpLogMethod =
  | 'GET'
  | 'POST'
  | 'PUT'
  | 'DELETE'
  | 'PATCH'
  | 'HEAD'
  | 'OPTIONS'

export interface IHttpLogListItem {
  id: string
  url: string
  method: HttpLogMethod
  reqHeaders?: Record<string, any>
  reqBody?: Record<string, any> | any[]
  reqSize?: number
  queryString?: Record<string, any>
  resHeaders?: Record<string, any>
  resBody?: Record<string, any> | any[]
  resCode: number
  resSize?: number
  interval: number
  latencyKong?: number
  latencyProxy?: number
  requestIP: string
  serviceName?: string
  routePath?: string
  consumerUsername?: string
  upstreamUri?: string
  startedAt?: string
  createdAt: string
}
