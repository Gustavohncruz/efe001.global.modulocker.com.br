export interface IInvoicePayerContractOwner {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  name: string
  cpfCnpj: string
  email: string
  phone: string
}

export interface IInvoicePayerResponse {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  name: string
  cpfCnpj: string
  email: string
  phone: string
  contractOwner: IInvoicePayerContractOwner
}

export interface IInvoicePayerPayload {
  id?: string
  name: string
  cpfCnpj?: string
  email: string
  phone: string
  contractOwnerId?: string
}
