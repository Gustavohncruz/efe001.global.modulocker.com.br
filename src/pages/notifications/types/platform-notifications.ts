import type { PaginationInfo } from '@/types/common'

export type PlatformNotificationStatus =
  | 'pending'
  | 'read'
  | 'accepted'
  | 'deleted'

export type PlatformNotificationSeverity =
  | 'info'
  | 'success'
  | 'warning'
  | 'error'

export type PlatformNotificationAction = 'read' | 'accept' | 'delete'

export interface IPlatformNotification {
  id: string
  source: string
  senderType: 'system' | 'user'
  senderUserId: string | null
  title: string
  body: string
  severity: PlatformNotificationSeverity
  route: string | null
  subjectType: string | null
  subjectId: string | null
  subjectLabel: string | null
  dedupKey: string | null
  createdAt: string
}

export interface IPlatformNotificationRow {
  id: string
  idx: number
  createdAt: string
  updatedAt: string
  state: number
  userId: string
  status: PlatformNotificationStatus
  readAt: string | null
  acceptedAt: string | null
  deletedAt: string | null
  notification: IPlatformNotification
}

export interface IPlatformNotificationList {
  info: PaginationInfo
  data: IPlatformNotificationRow[]
}

export interface IPlatformNotificationActionResult {
  action: PlatformNotificationAction
  requested: number
  succeeded: number
}
