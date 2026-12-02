export interface ISiteVisitData {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  modulocker: string
  user: string
  author: string
  description: string
  mlDescription: string
  mlSerialNumber: string
  pics: string[]
}

export type ISiteVisitResponse = ISiteVisitData

export interface ISiteVisitInitialValues {
  user: string
  author: string
  description: string
  mlSerialNumber: string
  mlDescription: string
  mlId: string
}

export interface ISiteVisitPayload extends ISiteVisitInitialValues {
  mlType?: 'GuardaVolumes' | 'Legacy' | 'Condominium'
}

export interface ISiteVisitEdit {
  modulocker: string
  visit: string
  description: string
  handledPics?: string[]
}

export interface IDelSiteVisit {
  modulocker: string
  visit: string
}

export interface SupportEditStore {
  visit: ISiteVisitData | null
  setVisit: (visit: ISiteVisitData | null) => void
}
