export interface IVoltsCampaignDevice {
  active: boolean
  synched: boolean
  deviceId: string
  serialNumber: string
  devCampId: string
  midiaSynched: boolean
  description: string
  disabled: boolean
  isAlive: boolean
}

export interface IVoltsCampaignMedia {
  id: string
  originalName: string
  size: number
  thumbnail: string
}

export interface IVoltsCampaignResponse {
  id: string
  code: string
  createdAt: string
  updatedAt: string
  currentMedia?: IVoltsCampaignMedia
  description: string
  devices: IVoltsCampaignDevice[]
  locked?: boolean
  ownerId: string
  ownerName: string
  startedAt: string
  state: string
}

export interface IVoltsCampaignFormValues {
  id?: string
  ownerId?: string
  description: string
  startedAt: string | Date
  media: string
  devices?: string[]
  cep?: string
  rua?: string
  numero?: string
  complemento?: string
  bairro?: string
  cidade?: string
  uf?: string
  pais?: string
}

export interface IVoltsCampaignCreate {
  id?: string
  ownerId?: string
  description: string
  startedAt: string
  media: string
  devices?: string[]
  cep?: string
  rua?: string
  numero?: string
  complemento?: string
  bairro?: string
  cidade?: string
  uf?: string
  pais?: string
}

export interface IVoltsCampaignActivate {
  campaignId: string
}

export interface IVoltsCampaignInactivate {
  campaignId: string
}

export interface IVoltsCampaignChangeDevices {
  devices: string[]
}

export interface IVoltsCampaignRefreshMedia {
  campaign: string
}

export interface IVoltsCepResponse {
  street: string
  neighborhood: string
  city: string
  uf: string
  zipcode: string
  erro?: boolean
}

export interface IVoltsAddressInfo {
  street: string
  neighborhood: string
  city: string
  uf: string
  zipcode: string
}
