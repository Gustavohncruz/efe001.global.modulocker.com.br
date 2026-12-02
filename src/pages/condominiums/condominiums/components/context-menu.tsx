import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Modal, RowOptions } from '@/components/common'
import { useLoginStore } from '@/store'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import type { ICondoCardData } from '../../types'
import { useCondominiumsActions } from '../services'
import { ActivationJourneyModal } from './activation-journey-modal'
import { ScanModulockersModal } from './scan-modulockers-modal'
import { ModalCondoLocation } from './modal-condo-location'
import { ModalResidentEnrollMode } from './modal-resident-enroll-mode'
import { withFinishNotice } from '@/helpers/platform-notifications'
import { getCondoPlatform } from '../../helpers'
import { buildCondoMenuItems, type CondoMenuModal } from './context-menu-items'

interface CondominiumsContextMenuProps {
  data: ICondoCardData
  refetch?: () => void
  transactionsOnly?: boolean
}

const CondominiumsContextMenu = ({
  data,
  refetch,
  transactionsOnly = false
}: CondominiumsContextMenuProps) => {
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()
  const [modal, setModal] = useState<CondoMenuModal | null>(null)
  const closeModal = () => setModal(null)

  const accountType = useLoginStore().currentAccount?.type

  const {
    postCondoActivate,
    loadingActivate,
    deleteCondoInactivate,
    loadingInactivate,
    postCondoActivateInstallation,
    loadingActivateInstallation,
    postCondoVersion,
    loadingVersion
  } = useCondominiumsActions()

  const isActive = data.state === 'active'
  const isNewPlatform = getCondoPlatform(data) === 'new'
  const nextVersion = isNewPlatform ? 'legacy' : 'new'
  const platformLabel = isNewPlatform ? 'nova' : 'legada'
  const nextPlatformLabel = isNewPlatform ? 'legada' : 'nova'

  const items = useMemo(
    () =>
      buildCondoMenuItems({
        condo: data,
        accountType,
        transactionsOnly,
        platformLabel,
        go: (path) => navigate(path, { state: { from: origin } }),
        openModal: setModal
      }),
    [data, accountType, transactionsOnly, platformLabel, navigate, origin]
  )

  const handleChangeState = () => {
    const action = isActive
      ? deleteCondoInactivate(data.id).then(() => refetch?.())
      : postCondoActivate(data.id).then(() => refetch?.())

    toast
      .promise(action, {
        loading: isActive ? 'Inativando...' : 'Ativando...',
        success: isActive
          ? 'Condomínio inativado com sucesso!'
          : 'Condomínio ativado com sucesso!',
        error: isActive
          ? 'Falha ao inativar condomínio.'
          : 'Falha ao ativar condomínio.'
      })
      .then(closeModal)
  }

  const handleActivateInstallation = () => {
    toast
      .promise(postCondoActivateInstallation(data.id), {
        loading: 'Enviando ativação...',
        success: withFinishNotice(
          'Ativação da instalação enviada com sucesso!'
        ),
        error: 'Falha ao enviar a ativação da instalação.'
      })
      .then(() => {
        closeModal()
        refetch?.()
      })
  }

  const handleChangeVersion = () => {
    toast
      .promise(postCondoVersion(data.id, nextVersion), {
        loading: 'Alterando a plataforma...',
        success: `Condomínio agora é atendido pela plataforma ${nextPlatformLabel}.`,
        error: 'Falha ao alterar a plataforma do condomínio.'
      })
      .then(() => {
        closeModal()
        refetch?.()
      })
  }

  return (
    <>
      <RowOptions items={items} />

      <Modal
        open={modal === 'state'}
        title={isActive ? 'Inativar Condomínio' : 'Ativar Condomínio'}
        text={`Confirma a ${isActive ? 'inativação' : 'ativação'} do condomínio?`}
        confirmText={isActive ? 'Inativar' : 'Ativar'}
        onClose={closeModal}
        onConfirm={handleChangeState}
        loading={loadingActivate || loadingInactivate}
      />

      <Modal
        open={modal === 'installation'}
        title="Ativar Instalação"
        text="Confirma o envio da ativação da instalação para os modulockers do condomínio?"
        confirmText="Ativar"
        onClose={closeModal}
        onConfirm={handleActivateInstallation}
        loading={loadingActivateInstallation}
      />

      <Modal
        open={modal === 'version'}
        title="Alterar a plataforma do condomínio"
        text={`Este condomínio é atendido hoje pela plataforma ${platformLabel}. Passar para a ${nextPlatformLabel} muda a origem do QRCode de cadastro exibido nos modulockers, quem ativa o morador pelo aplicativo e o espelhamento da edição no sistema legado. Confirma?`}
        confirmText="Alterar"
        onClose={closeModal}
        onConfirm={handleChangeVersion}
        loading={loadingVersion}
      />

      <ActivationJourneyModal
        open={modal === 'journey'}
        condoId={data.id}
        onClose={closeModal}
      />

      <ScanModulockersModal
        open={modal === 'scan'}
        condoId={data.id}
        onClose={closeModal}
      />

      <ModalCondoLocation
        open={modal === 'location'}
        condoId={data.id}
        onClose={closeModal}
        onSaved={refetch}
      />

      <ModalResidentEnrollMode
        open={modal === 'enrollMode'}
        condoId={data.id}
        onClose={closeModal}
        onSaved={refetch}
      />
    </>
  )
}

export { CondominiumsContextMenu }
