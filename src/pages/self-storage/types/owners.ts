/* eslint-disable @typescript-eslint/no-explicit-any */
export interface IOwnerResponse {
  id: string
  state: string
  name: string
  cnpj: string
  fantasyName: string
  email: string | null
  supportPhone: string
  createdAt: string
  address: {
    id: string
    state: string
    street: string
    number: string
    createdAt: string
    updatedAt: string
    complement: string
    neighborhood: string
    city: string
    zipcode: string
    province: {
      id: string
      state: string
      name: string
      uf: string
    }
  }
  manager: {
    id: string
    state: string
    name: string
    phone: string
  }
  token: string | null
  login: string | null
  maxPaymentTime: string | null
  hasOwnerAccount: boolean
}

export interface ISumupSettings {
  apiToken: string
  merchantCode: string
  ownerId: string
}

export type PaymentData = {
  clientId: string
  clientSecret: string
  chave: string
  maxPaymentTime: number
  cert: any
}

export interface IPaymentEfipayResponse extends PaymentData {
  ownerId: string
}

export interface IOwnerInviteData {
  name?: string
  phone: string
  profile: string
  owner: string
}

export interface IOwnerInitialValues {
  name: string
  cnpj: string
  fantasyName: string
  email?: string
  zipcode: string
  street: string
  number: string
  complement?: string
  neighborhood: string
  city: string
  uf: string
  supportPhone: string
}

export interface IGetOwnerAddress {
  id: string
  state: string
  street: string
  number: string
  createdAt: string
  updatedAt: string
  complement: string
  neighborhood: string
  city: string
  zipcode: string
  province: {
    id: string
    state: string
    name: string
    uf: string
  }
}

export interface IGetOwner {
  id: string
  state: string
  name: string
  cnpj: string
  fantasyName: string
  email: string | null
  supportPhone: string
  createdAt: string
  address: IGetOwnerAddress
  token: string
  login: string
  maxPaymentTime: string
  hasOwnerAccount: boolean
}
