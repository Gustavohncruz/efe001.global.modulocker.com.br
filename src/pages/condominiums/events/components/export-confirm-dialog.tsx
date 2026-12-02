import { type FC } from 'react'
import { Modal } from '@/components/common'
import type { EventExportType } from '../types'

const TYPE_LABELS: Record<EventExportType, string> = {
  xlsx: 'Excel (.xlsx)',
  csv: 'CSV (.csv)',
  pdf: 'PDF'
}

interface Props {
  type: EventExportType | null
  count: number
  loading?: boolean
  onConfirm: () => void
  onClose: () => void
}

/** Confirmação da exportação dos eventos filtrados. */
const ExportConfirmDialog: FC<Props> = ({
  type,
  count,
  loading,
  onConfirm,
  onClose
}) => (
  <Modal
    open={!!type}
    title="Exportar eventos"
    text={
      type
        ? `Exportar ${count.toLocaleString('pt-BR')} evento(s) filtrado(s) em ${TYPE_LABELS[type]}?`
        : ''
    }
    loading={loading}
    confirmText="Exportar"
    onClose={onClose}
    onConfirm={onConfirm}
  />
)

export { ExportConfirmDialog }
