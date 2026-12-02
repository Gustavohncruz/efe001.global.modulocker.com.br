/**
 * Tipos do cadastro público de moradores (resident-enroll). O fluxo é acessado
 * por um token de convite e não requer login: validação dos termos → busca das
 * informações da sessão → envio dos destinatários.
 */

/** Retorno da validação do token (`/resident-enroll/validate/:token`). */
export interface IResidentValidate {
  valid: boolean
  condoName: string
  // Ausente quando o condomínio não tem termos cadastrados — nesse caso não há
  // o que aceitar e a tela vai direto para o formulário.
  terms?: string
}

/**
 * Destinatário como retornado pelo serviço de cadastro — mesma nomenclatura do
 * IResidentPayload enviado no PUT. Campos opcionais porque o back omite o que
 * ainda não foi preenchido (ex.: isIfoodUser); o mapeamento para o modelo de UI
 * (Resident) trata os defaults. A unidade habitacional é dinâmica (definida pelo
 * buildingInfo): cada item liga o campo (kindId) ao valor preenchido, e esse
 * valor é o RÓTULO da opção (ex.: "102"), não o id dela.
 */
export interface IResidentInfoResident {
  id?: string
  name?: string
  unit?: {
    kindId: string
    value: string
  }[]
  isHandi?: boolean
  receiveOnlyOnHandiBoxes?: boolean
  isIfoodUser?: boolean
}

/**
 * Campo dinâmico da unidade habitacional (ex.: Bloco, Torre). `value` identifica
 * o campo e `values[]` traz as opções selecionáveis.
 */
export interface IResidentBuildingField {
  id: string
  value: string
  values?: {
    id: string
    value: string
  }[]
  type?: string
}

/** Informações da sessão (`/resident-enroll/session-info/:token`). */
export interface IResidentInfo {
  // Vazio em um cadastro novo: o back gera o id no primeiro envio.
  id?: string
  wppAccount: {
    kind: 'Phone' | 'WppAccount'
    value: string
  }
  phone: string
  condo: {
    name: string
    description: string
    address: string
  }
  modulockers: string[]
  residents: IResidentInfoResident[]
  buildingInfo: IResidentBuildingField[]
}

/** Payload enviado no PUT do cadastro. */
export interface IResidentPayload {
  id?: string
  phone: string
  residents: {
    id?: string
    name: string
    unit: {
      kindId: string
      value: string
    }[]
    isHandi: boolean
    receiveOnlyOnHandiBoxes: boolean
    isIfoodUser: boolean
  }[]
}
