/* eslint-disable @typescript-eslint/no-explicit-any */

export interface IMlswSystemEventRow {
  id: string
  deviceId: string
  mlswId: string | null
  mlswSn: string | null
  mlswDescription: string | null
  event: string
  args: Record<string, any> | null
  at: string
  receivedAt: string
}

export interface IMlswSystemEventListResponse {
  info: { total: number }
  data: IMlswSystemEventRow[]
}
