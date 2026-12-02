import type { StatTone } from '@/components/common'
import { AuditOperation } from '../../types'

const operationLabel: Record<AuditOperation, string> = {
  [AuditOperation.CREATE]: 'Criação',
  [AuditOperation.UPDATE]: 'Alteração',
  [AuditOperation.REMOVE]: 'Remoção',
  [AuditOperation.ACTION]: 'Ação',
  [AuditOperation.READ]: 'Leitura'
}

const operationTone: Record<AuditOperation, StatTone> = {
  [AuditOperation.CREATE]: 'success',
  [AuditOperation.UPDATE]: 'warning',
  [AuditOperation.REMOVE]: 'error',
  [AuditOperation.ACTION]: 'primary',
  [AuditOperation.READ]: 'default'
}

export const getAuditOperationLabel = (operation: AuditOperation): string =>
  operationLabel[operation] ?? operation

export const getAuditOperationTone = (operation: AuditOperation): StatTone =>
  operationTone[operation] ?? 'default'
