export interface IContractOwnerPayload {
  id?: string
  name: string
  cpfCnpj: string
  email: string
  phone: string
  rua: string
  numero: string
  complemento?: string
  bairro: string
  cidade: string
  uf: string
  cep: string
  pais: string
}

export interface IContractOwnerResponse extends IContractOwnerPayload {
  id: string
  createdAt: string
  updatedAt: string
  state: string
}
