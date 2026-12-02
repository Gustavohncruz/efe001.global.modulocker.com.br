export interface IAdminProfile {
  id: string
  name: string
  description: string
  createdAt: string
  updatedAt: string
  type: string
}

export const ADMIN_STATES = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  LOCKED: 'locked'
} as const

export type AdminState = (typeof ADMIN_STATES)[keyof typeof ADMIN_STATES]

export interface AdminAccount {
  type: string
  id: string
  state: string
  hState: string
  description: string | null
  profile: string
  profileId: string
  ownerId: string
  owner: string
}

/** Usuário gvmanager retornado em `/users/gvmanager`. */
export interface AdminResponse {
  id: string
  name: string
  nick: string | null
  handi: boolean
  receiveOnRegular: boolean
  createdAt: string
  currentAccount: {
    type: string
    id: string
  }
  phone: string
  email: string
  pushToken: string | null
  appStatus: string
  cpf: string | null
  emailSubscriber: boolean
  whatsappSubscriber: boolean
  state: string
  hState: string
  accounts: AdminAccount[]
}

/** Payload do convite (`/invites/gvmanager`). */
export interface AdminInviteData {
  owner?: string
  name?: string
  phone: string
  profile: string
  email?: string
}

/** Valores do formulário de convite/detalhe. */
export interface AdminFormValues {
  owner: string
  name: string
  profile: string
  phone: string
  email: string
}
