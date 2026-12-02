export interface INewAgentResponse {
  id: string
  userId?: string
  createdAt: string
  updatedAt: string
  state: string
  disabled: boolean
  masterAdmin: boolean
  useManagementApp: boolean
  useSupport: boolean
  phone: string
  agentName: string
  docType: 'CPF' | 'CNPJ'
  document: string
  condoId: string
  condoName: string
  profileId: string
  profileName: string
  company: string
  companyCnpj: string
}

/** Ação de alteração de estado de um agente (app de gestão, suporte, bloqueio). */
export interface IAgentHandler {
  endpoint: 'app' | 'support' | 'block'
  action: 'use' | 'revoke' | 'block' | 'unblock'
  manager: string
  condo: string
}

export interface IAgentProfile {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  profile: string
}

/** Valores do formulário de inclusão/edição de agente. */
export interface IAgentFormValues {
  id?: string
  name?: string
  docType: 'CPF' | 'CNPJ'
  document: string
  phone: string
  condos: string
  profileId: string
  company?: string
  companyCnpj?: string
  useManagementApp: boolean
  canUseSupport: boolean
  masterAdmin: boolean
  isCondoPhone?: boolean
}

/** Payload de criação de agente (convite). */
export interface IPostAgent {
  name?: string
  docType: 'CPF' | 'CNPJ'
  document: string
  phone: string
  condos: string[]
  profileId: string
  company?: string
  companyCnpj?: string
  useManagementApp: boolean
  canUseSupport: boolean
  masterAdmin: boolean
  isCondoPhone?: boolean
}

/** Payload de atualização de agente. */
export interface IUpdateAgent extends IPostAgent {
  id: string
  disabled: boolean
}

/** Valores do formulário de inclusão de telefone do condomínio. */
export interface IAgentPhoneFormValues {
  condos: string
  phone: string
  profileId: string
  docType: 'CPF' | 'CNPJ'
  document: string
  useManagementApp: boolean
  canUseSupport: boolean
}

/** Payload de criação de telefone do condomínio. */
export interface IAgentPhonePost {
  condos: string[]
  phone: string
  profileId: string
  docType: 'CPF' | 'CNPJ'
  document: string
  useManagementApp: boolean
  canUseSupport: boolean
}

export interface ICondoAgentAdmin {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  userId: string
  name: string
  phone: string
  email: string
  docType: 'CPF' | 'CNPJ'
  document: string
  secret: string
  isCondoPhone: boolean
  userSynchState: string
}

/** Payload de transferência de administração do condomínio. */
export interface IChangeAdmin {
  condoId: string
  newAdminId: string
}

/** Payload de confirmação do convite de administrador (aceite público). */
export interface ICondoManagerConfirmInvite {
  token: string
  email: string
  password: string
}

/** Valores do formulário de aceite de convite. */
export interface IConfirmInviteFormValues {
  token: string
  email: string
  password: string
  confirmPassword: string
}
