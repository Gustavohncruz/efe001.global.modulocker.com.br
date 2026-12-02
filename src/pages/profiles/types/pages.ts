export interface IPagesResponse {
  id: string
  name: string
  path: string
  description: string
  createdAt: string
  order: number | null
  state: string
}

export interface IPagesForm {
  name: string
  path: string
  parent?: string
  description: string
  modal: boolean
}

export type IPagesPayload = {
  id?: string
  name: string
  path: string
  description: string
  modal: boolean
}
