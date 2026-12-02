/** Tipos de convite aceitos na URL pública `/invite/:inviteType/:inviteId`. */
export const INVITE_TYPES = {
  OWNER: 'gvowner',
  MANAGER: 'gvmanager'
} as const

export type InviteType = (typeof INVITE_TYPES)[keyof typeof INVITE_TYPES]

/** Payload enviado à API ao aceitar o convite. */
export interface IInviteAccept {
  invite: string
  name: string
  password: string
}

export interface IInviteAcceptFormValues extends IInviteAccept {
  confirmPassword: string
}
