import type {
  IPlatformNotification,
  PlatformNotificationSeverity,
  PlatformNotificationStatus
} from '@/pages/notifications/types'
import type { PaginationInfo } from '@/types/common'

export interface IPlatformNotificationRecipient {
  id: string
  userId: string
  status: PlatformNotificationStatus
  readAt: string | null
  acceptedAt: string | null
  deletedAt: string | null
  createdAt: string
}

export interface IPlatformNotificationDetail extends IPlatformNotification {
  recipients: IPlatformNotificationRecipient[]
}

export interface IPlatformNotificationSendPayload {
  recipientUserIds: string[]
  title: string
  body: string
  severity?: PlatformNotificationSeverity
  route?: string
  subject?: { type: string; id: string; label?: string }
}

export interface IPlatformNotificationSendResult {
  notificationId: string
  recipients: number
  deduplicated: boolean
}

export interface IBackofficeUser {
  id: string
  name: string
  phone?: string
}

export interface IBackofficeUserList {
  data: IBackofficeUser[]
  info: PaginationInfo
}
