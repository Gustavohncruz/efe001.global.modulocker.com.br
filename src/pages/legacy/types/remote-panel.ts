export interface IArgusFrame {
  format: string
  w: number
  h: number
  seq: number
  image: string
  receivedAt: number
}

export interface IArgusFrameResponse {
  frame: IArgusFrame | null
}

export interface IArgusPoint {
  x: number
  y: number
}
