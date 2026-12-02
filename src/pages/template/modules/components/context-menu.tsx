import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconBinoculars, IconEdit, IconTrash } from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import { converter } from '@/helpers/crypto'
import { ModalModuleView } from './modal-module-view'
import type { IModulesResponse } from '../../types'
import { useServicesLockerManager } from '../services'
import toast from 'react-hot-toast'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface ModulesContextMenuProps {
  data: IModulesResponse
  refetch?: () => void
}

const ModulesContextMenu = ({ data, refetch }: ModulesContextMenuProps) => {
  const [modalView, setModalView] = useState(false)
  const [modalConfirmDelete, setModalConfirmDelete] = useState(false)

  const { delModule, isLoading } = useServicesLockerManager(false)

  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const moduleData = converter(JSON.stringify(data))

  const handleDelete = () => {
    toast
      .promise(delModule(data.id), {
        loading: 'Excluindo módulo...',
        success: 'Módulo excluído com sucesso!',
      })
      .then(() => {
        refetch?.()
        setModalConfirmDelete(false)
      })
  }

  const items = useMemo(() => {
    const common = [
      {
        Icon: <IconBinoculars size={14} />,
        label: 'Visualizar',
        fn: () => setModalView(true),
      },
    ]

    const managerBoxes = [
      {
        Icon: <IconEdit size={14} />,
        label: 'Editar',
        fn: () =>
          navigate(`/template/modules/edit/${moduleData}`, {
            state: { from: origin }
          }),
      },
      {
        Icon: <IconTrash size={14} />,
        label: 'Excluir',
        fn: () => setModalConfirmDelete(true),
      },
    ]

    return [...common, ...managerBoxes]
  }, [moduleData, navigate, origin])
  return (
    <>
      <RowOptions items={items} />

      <ModalModuleView
        data={data}
        open={modalView}
        onClose={() => setModalView(false)}
      />
      <Modal
        open={modalConfirmDelete}
        onClose={() => setModalConfirmDelete(false)}
        onConfirm={handleDelete}
        loading={isLoading}
        title="Excluir Módulo"
        text={`Confirma a exclusão do Módulo ${data.code}?`}
      />
    </>
  )
}

export { ModulesContextMenu }
