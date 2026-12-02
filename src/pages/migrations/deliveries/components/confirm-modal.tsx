import type { FC } from 'react'
import { Modal } from '@/components/common'
import {
  legacyDeliveryTargetStateLabel,
  type LegacyDeliveryTargetState
} from '../../types'
import type { ILegacyDeliverySummary } from '../helpers'

interface ConfirmModalProps {
  open: boolean
  summary: ILegacyDeliverySummary
  loading?: boolean
  onClose: () => void
  onConfirm: () => void
}

interface BlockProps {
  title: string
  lines: string[]
}

const Block: FC<BlockProps> = ({ title, lines }) => (
  <div className="mb-4">
    <p className="mb-1 font-semibold">{title}</p>
    {lines.length === 0 ? (
      <p>Nenhuma</p>
    ) : (
      <ul className="list-disc pl-5">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    )}
  </div>
)

const stateLabel = (state: LegacyDeliveryTargetState) =>
  legacyDeliveryTargetStateLabel[state]

const ConfirmMigrationModal: FC<ConfirmModalProps> = ({
  open,
  summary,
  loading,
  onClose,
  onConfirm
}) => (
  <Modal
    open={open}
    size="lg"
    title="Revisar e confirmar"
    confirmText="Confirmar migração"
    loading={loading}
    onClose={onClose}
    onConfirm={onConfirm}
  >
    <Block
      title="Serão importadas (CODE → estado alvo)"
      lines={summary.imports.map(
        (item) => `${item.legacyId} → ${stateLabel(item.targetState)}`
      )}
    />
    <Block
      title="Receberão QR novo (o antigo deixa de valer)"
      lines={summary.newQr.map(String)}
    />
    <Block title="Serão descartadas" lines={summary.discards.map(String)} />
    <p>
      Moradores que receberão a notificação de migração:{' '}
      <strong>{summary.notifyRecipients}</strong>
    </p>
  </Modal>
)

export { ConfirmMigrationModal }
