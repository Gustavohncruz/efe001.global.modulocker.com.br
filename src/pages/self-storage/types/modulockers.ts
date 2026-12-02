/* eslint-disable @typescript-eslint/no-explicit-any */

export const MODULOCKER_STATES = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  LOCKED: 'locked',
} as const

export type ModulockerState =
  (typeof MODULOCKER_STATES)[keyof typeof MODULOCKER_STATES]

/** Payload de inclusão/edição (`/gv/modulocker/set`). */
export interface IModulockerManage {
  id?: string
  ownerId?: string
  description: string
  templateId: string
  settings?: { key: string; value: any }[]
  mode?: string
}

/** Valores do formulário de inclusão (etapa de dados). */
export interface ModulockerFormValues {
  ownerId: string
  description: string
}

export interface ISetModuleBox {
  tag: number
  size: string
  isFood?: boolean
  isThermal: boolean
  isHandi: boolean
  isRegularReservable: boolean
  slot: number
  graphSlot: number
  isTamper: boolean
  isReserved: boolean
}

export interface ISetModule {
  id: string
  createdAt: string
  code: string
  description: string
  isHmi: boolean
  address: number
  boxes: ISetModuleBox[]
}

/** Template/conjunto disponível para criar um modulocker (`/mltemplate/set`). */
export interface IGetSet {
  id: string
  code: string
  description: string
  modules: ISetModule[]
}

export interface IModulockerResponse {
  id: string
  code: string
  description: string
  serialNumber: string
  createdAt: string
  updatedAt: string
  rabbitSynched: boolean
  mode: string
  template: {
    id: string
    code: string
    description: string
  }
  modules: IModulockerModules[]
  setting: {
    id: string
    name: string
    description: string
    settings: IModulockerSettings[]
    createdAt: string
    updatedAt: string
    state: string
  }
  state: string
  enrolled: boolean
  isConnected: boolean
  online: boolean
  gvOwnerId?: string
  posId: string
  posName: string
  gvSynched: boolean
  hasCardReader: boolean
  draftSettings?: {
    code: string
    id: string
    setting: any
  }
  elginTefCnpj: string
  elginTerminalId: string
  useElginPayment: boolean
}

interface IModulockerModules {
  id: string
  code: string
  description: string
  isHmi: boolean
  address: number
  enrolled: boolean
  boxes: IModulesBoxes[]
}

interface IModulesBoxes {
  id: string
  tag: number
  relativeTag: number
  size: string
  isHandi: boolean
  isTamper: boolean
  isFood: boolean
  graphSlot: number
  slot: number
  enrolled: boolean
  isRegularReservable: boolean
  currentTransaction: any
  currentUsers: any
  boxState: string
  observation: string | null
}

interface IModulockerSettings {
  key: string
  type: string
  value: string | number | boolean
  level: number
}

/** Payload de vínculo de leitora de pagamento Sumup (`/sumup/reader`). */
export interface IPaymentReader {
  mlId: string
  pairingCode: string
  name: string
  ownerId: string
}

/** Dados da leitora de pagamento vinculada a um modulocker. */
export interface IPaymentReaderData {
  id?: string
  device?: {
    identifier?: string
    model?: string
  }
}

/** Payload base das operações de TEF Elgin. */
interface IModulockerTef {
  serialNumber: string
}

/** Habilita/desabilita o pagamento TEF Elgin (`/modulocker/payment/elgin/use`). */
export interface IModulockerTefUse extends IModulockerTef {
  useElginPayment: boolean
}

/** Atualiza os dados do TEF Elgin (`/modulocker/payment/elgin/info`). */
export interface IModulockerTefInfo extends IModulockerTef {
  elginTerminalId: string
  elginTefCnpj: string
}
