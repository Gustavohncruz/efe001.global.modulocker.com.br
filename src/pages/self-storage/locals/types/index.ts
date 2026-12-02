export interface LocalModulocker {
  mlId: string
  modulocker?: string
  serialNumber?: string
  description: string
  useElginPayment: boolean
  operationId: string
  operation?: string
}

export interface LocalAddress {
  id?: string
  zipcode: string
  street: string
  number: string
  complement?: string
  neighborhood: string
  city: string
  uf: string
}

/** Item retornado na listagem (`/location/:accountType`). */
export interface LocalResponse {
  id: string
  state: string
  name: string
  ownerId?: string
  ownerName?: string
  createdAt?: string
  addressInfo: string
  addressId?: string
  maxConcurrentReservations: number
  modulockers: LocalModulocker[]
}

/** Detalhe completo de um local (`/location/detailed/:id`). */
export interface LocalDetail {
  id: string
  ownerId: string
  ownerName: string
  name: string
  addressId: string
  maxConcurrentReservations: number
  state: string
  modulockers: LocalModulocker[]
  address: LocalAddress
}

/** Valores do formulário (Formik). `owner` no formato `${id}_${name}`. */
export interface LocalFormValues {
  name: string
  owner: string
  zipcode: string
  street: string
  number: string
  complement?: string
  neighborhood: string
  city: string
  uf: string
  maxConcurrentReservations: number
  modulockers: LocalModulocker[]
  disabledFields?: Partial<Record<string, boolean>>
}

export interface LocalPayload {
  id?: string
  name: string
  ownerId?: string
  ownerName?: string
  address: LocalAddress
  addressInfo: string
  maxConcurrentReservations: number
  modulockers: LocalModulocker[]
}

/** Opções carregadas conforme a empresa (owner) selecionada. */
export interface OwnerOperationItem {
  id: string
  name: string
}

export interface OwnerModulockerItem {
  id: string
  description: string
  serialNumber?: string
  useElginPayment?: boolean
}
