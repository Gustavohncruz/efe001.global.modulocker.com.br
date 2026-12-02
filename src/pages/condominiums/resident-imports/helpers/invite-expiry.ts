import dayjs from 'dayjs'
import type { Theme } from '@/theme'
import { IMPORT_INVITE_STATE, type IImportInvite } from '../../types'
import { formatDateTime } from '../../helpers'

const EXPIRY_WARNING_HOURS = 24

export const inviteExpired = (invite: IImportInvite) =>
  invite.state === IMPORT_INVITE_STATE.Expired ||
  (invite.state === IMPORT_INVITE_STATE.Waiting &&
    dayjs(invite.expiresAt).isBefore(dayjs()))

export const invitePending = (invite: IImportInvite) =>
  invite.state === IMPORT_INVITE_STATE.Waiting && !inviteExpired(invite)

export const expiryShown = (invite: IImportInvite) =>
  invite.state === IMPORT_INVITE_STATE.Waiting ||
  invite.state === IMPORT_INVITE_STATE.Expired

export const expiryColor = (invite: IImportInvite, theme: Theme) => {
  if (inviteExpired(invite)) return theme.text.error
  if (dayjs(invite.expiresAt).diff(dayjs(), 'hour') < EXPIRY_WARNING_HOURS)
    return theme.text.warning

  return undefined
}

export const sentLabel = (invite: IImportInvite) =>
  invite.notifiedAt ? formatDateTime(invite.notifiedAt) : 'Na fila'
