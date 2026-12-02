import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconEdit,
  IconPhotoPlus,
  IconBoxSeam,
  IconSettings,
  IconTrash
} from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import type { MenuItem } from '@/components/common'
import { useLoginStore } from '@/store'
import { useSupportStore } from '@/store'
import { useDeleteSiteVisitService } from '@/services/support'
import type { ISiteVisitData } from '../types'
import type { SupportVariant } from '../variants'
import { ModalAddEvidence } from './modal-add-evidence'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface SupportContextMenuProps {
  variant: SupportVariant
  data: ISiteVisitData
  refetch?: () => void
}

const SupportContextMenu = ({
  variant,
  data,
  refetch
}: SupportContextMenuProps) => {
  const [evidenceModal, setEvidenceModal] = useState(false)
  const [deleteModal, setDeleteModal] = useState(false)

  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { serialNumber } = useParams<{ serialNumber: string }>()
  const hasSerialNumber = Boolean(serialNumber)

  const { currentAccount } = useLoginStore()
  const isBackoffice = currentAccount?.type === 'backoffice'

  const { editVisit } = useSupportStore()
  const { mutate: deleteSiteVisit, isLoading: loadingDelete } =
    useDeleteSiteVisitService()

  const handleEdit = () => {
    editVisit.setVisit(data)
    navigate(`${variant.basePath}/${data.mlSerialNumber}/edit/${data.id}`, {
      state: { from: origin }
    })
  }

  const handleViewModulocker = () => {
    navigate(`${variant.basePath}/${data.mlSerialNumber}`, {
      state: { from: origin }
    })
  }

  const handleDelete = () => {
    toast
      .promise(
        deleteSiteVisit({ visit: data.id, modulocker: data.modulocker }),
        {
          loading: 'Removendo...',
          success: 'Atendimento removido com sucesso!'
        }
      )
      .then(() => {
        setDeleteModal(false)
        refetch?.()
      })
  }

  const items = useMemo<MenuItem[]>(() => {
    const menu: MenuItem[] = [
      {
        Icon: <IconEdit size={14} />,
        label: 'Editar Atendimento',
        fn: handleEdit
      },
      {
        Icon: <IconPhotoPlus size={14} />,
        label: 'Incluir Evidência',
        fn: () => setEvidenceModal(true)
      }
    ]

    if (!hasSerialNumber) {
      menu.push({
        Icon: <IconBoxSeam size={14} />,
        label: 'Ver Modulocker',
        fn: handleViewModulocker
      })
    }

    if (variant.controlPanelPath) {
      const controlPanelPath = variant.controlPanelPath

      menu.push({
        Icon: <IconSettings size={14} />,
        label: 'Painel de Controle',
        fn: () =>
          navigate(controlPanelPath(data.mlSerialNumber), {
            state: { from: origin }
          })
      })
    }

    if (isBackoffice) {
      menu.push({
        Icon: <IconTrash size={14} />,
        label: 'Excluir Atendimento',
        fn: () => setDeleteModal(true)
      })
    }

    return menu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, data, hasSerialNumber, isBackoffice])

  return (
    <>
      <RowOptions items={items} />

      <ModalAddEvidence
        open={evidenceModal}
        visitId={data.id}
        onClose={() => setEvidenceModal(false)}
        refetch={refetch}
      />

      <Modal
        open={deleteModal}
        title="Remover Atendimento"
        text="Tem certeza que deseja remover este atendimento?"
        confirmText="Remover"
        onClose={() => setDeleteModal(false)}
        onConfirm={handleDelete}
        loading={loadingDelete}
      />
    </>
  )
}

export { SupportContextMenu }
