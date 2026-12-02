export type GvOffEventStep = {
  createAt: string
  stepEvent: string
}

export type GvOffBoxSize = 'P' | 'M' | 'G' | 'GG'

export interface IGvOffEventsResponse {
  id: string
  modulocker: string
  boxTag: string
  boxSize: GvOffBoxSize
  user: string
  rentalState: string
  createdAt: string
  steps: GvOffEventStep[]
}
