/* eslint-disable @typescript-eslint/no-explicit-any */

export const AuditOperation = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  REMOVE: 'REMOVE',
  ACTION: 'ACTION',
  READ: 'READ'
} as const

export type AuditOperation =
  (typeof AuditOperation)[keyof typeof AuditOperation]

export interface IAuditLogListItem {
  id: string
  operation: AuditOperation
  serviceName: string
  entity: string
  entityId: string | null
  userId: string
  userName: string
  userEmail?: string | null
  userRole?: string | null
  occurredAt: string
}

export interface IAuditLogDetail extends IAuditLogListItem {
  from: Record<string, any> | null
  to: Record<string, any> | null
  changed: Record<string, any> | null
  requestBody: Record<string, any> | null
}
