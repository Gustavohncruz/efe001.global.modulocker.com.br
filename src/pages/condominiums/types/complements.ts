/** Tipo de complemento (unit-kind) já cadastrado para um condomínio. */
export interface ICondominiumKindUnit {
  complementKind: {
    id: string
    value: string
  }
  id: string
  index: number
  value: string
}

/** Item da lista de tipos de complemento disponíveis (complement-kinds). */
export interface IComplementKind {
  id: string
  value: string
}

/** Entrada de complemento na árvore de tipos (label exibido + id do kind + pai). */
export type ComplementEntry = {
  label: string
  value: string
  parent?: string
}

/** Payload de criação dos tipos de complemento de um condomínio. */
export interface IComplementTypesPayload {
  condoId: string
  kinds: {
    complementKindId: string
    index: number
    value: string
  }[]
}

/** Regras de identificação/numeração de um complemento. */
export interface IComplementDetails {
  complement: string
  quantity: number
  identifyType?: 'numeric' | 'alphabetic' | 'custom'
  name?: string[]
  initialFormat?: string
  apartmentsDigit?: string
  apartmentsPerFloor?: string
}

/** Quantidade definida para cada complemento. */
export type ComplementValues = {
  complement: string
  quantity: number
}

/** Nó da árvore de unidades enviada/recebida da API. */
export interface ICondominiumUnitsPayload {
  id?: string
  unitKindId: string
  value: string
  items?: ICondominiumUnitsPayload[]
}

export type ICondominiumUnitResponse = ICondominiumUnitsPayload

/** Payload de criação das unidades de um condomínio. */
export interface ICondoUnitValuesPayload {
  condoId: string
  data: ICondominiumUnitsPayload[]
}
