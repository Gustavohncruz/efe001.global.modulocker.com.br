import { ModalContainer } from '@/components/common'

interface ModalResendInviteProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  loading?: boolean
}

const ModalResendInvite = ({
  open,
  onClose,
  onConfirm,
  loading
}: ModalResendInviteProps) => {
  return (
    <ModalContainer
      title="Reenviar Convite"
      open={open}
      onClose={onClose}
      onConfirm={onConfirm}
      confirmText="Reenviar"
      loading={loading}
      size="sm"
    >
      <p>Tem certeza que deseja reenviar o convite?</p>
    </ModalContainer>
  )
}

export { ModalResendInvite }
