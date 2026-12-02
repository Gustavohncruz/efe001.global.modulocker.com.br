export interface IConnectionLogResponse {
  id: string
  createdAt: string
  serialNumber: string
  mlId: string
  isConnected: boolean
  upload: boolean
  download: boolean
}

export interface IConnectionTimeline {
  date: string
  isConnected: boolean
}