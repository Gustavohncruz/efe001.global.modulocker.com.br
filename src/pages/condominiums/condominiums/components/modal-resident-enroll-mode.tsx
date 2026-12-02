import type { FC } from 'react'
import toast from 'react-hot-toast'
import { IconUserPlus } from '@tabler/icons-react'
import { Modal } from '@/components/common'
import { useServicesCondoEnrollMode } from '../services'

interface ModalResidentEnrollModeProps {
  condoId: string
  open: boolean
  onClose: () => void
  onSaved?: () => void
}

const DIRECT_TEXT =
  'Hoje este condomínio cadastra moradores direto, sem convite: o "+ Adicionar" e a planilha aprovada cadastram na hora. Passar para convite faz o cadastro manual e a planilha enviarem um link pelo WhatsApp, e o morador só entra quando aceita. Confirma?'

const INVITE_TEXT =
  'Hoje este condomínio cadastra moradores por convite: o morador recebe um link pelo WhatsApp e só entra quando aceita. Passar para cadastro direto faz o "+ Adicionar" e a planilha aprovada cadastrarem na hora, sem convite. Confirma?'

const ModalResidentEnrollMode: FC<ModalResidentEnrollModeProps> = ({
  condoId,
  open,
  onClose,
  onSaved
}) => {
  const {
    directResidentEnroll,
    loadingEnrollMode,
    setDirectResidentEnroll,
    savingEnrollMode
  } = useServicesCondoEnrollMode(condoId, open)

  const known = directResidentEnroll !== undefined

  const handleConfirm = () => {
    if (!known) return

    const next = !directResidentEnroll

    toast
      .promise(setDirectResidentEnroll(next), {
        loading: 'Alterando o cadastro de moradores...',
        success: next
          ? 'O condomínio agora cadastra moradores direto.'
          : 'O condomínio agora cadastra moradores por convite.',
        error: 'Falha ao alterar o cadastro de moradores.'
      })
      .then(() => {
        onClose()
        onSaved?.()
      })
      .catch(() => undefined)
  }

  return (
    <Modal
      open={open}
      title="Cadastro de moradores"
      text={
        !known
          ? loadingEnrollMode
            ? 'Carregando o modo de cadastro do condomínio...'
            : 'Não foi possível carregar o modo de cadastro do condomínio.'
          : directResidentEnroll
            ? DIRECT_TEXT
            : INVITE_TEXT
      }
      Icon={<IconUserPlus size={22} />}
      confirmText={
        !known
          ? 'Alterar'
          : directResidentEnroll
            ? 'Passar para convite'
            : 'Passar para cadastro direto'
      }
      closeText="Cancelar"
      loading={loadingEnrollMode || savingEnrollMode}
      onClose={onClose}
      onConfirm={handleConfirm}
    />
  )
}

export { ModalResidentEnrollMode }
