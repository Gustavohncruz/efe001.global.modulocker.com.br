import type { PaginationInfo } from '@/types/common'

export interface IRouteResponse {
  id: string
  service: string
  method: string
  path: string
  variants: string[] | null
  removed: boolean
}

export interface IRouteListResponse {
  data: IRouteResponse[]
  info: PaginationInfo
}
