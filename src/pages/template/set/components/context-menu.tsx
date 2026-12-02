import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconBinoculars, IconEdit, IconTrash } from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import { converter } from '@/helpers/crypto'
import type { ISetsResponse } from '../../types'
import { ModalSetView } from './modal-set-view'
import { useServicesSetManager } from '../services'
import toast from 'react-hot-toast'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface SetContextMenuProps {
  data: ISetsResponse
  refetch?: () => void
}

const SetContextMenu = ({ data, refetch }: SetContextMenuProps) => {
  const [modalView, setModalView] = useState(false)
  const [modalConfirmDelete, setModalConfirmDelete] = useState(false)

  const { removeSet, isLoading } = useServicesSetManager()

  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const setData = converter(JSON.stringify(data))

  const handleDelete = () => {
    toast
      .promise(removeSet(data.id), {
        loading: 'Excluindo Set...',
        success: 'Set excluído com sucesso!'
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
        fn: () => setModalView(true)
      }
    ]

    const managerBoxes = [
      {
        Icon: <IconEdit size={14} />,
        label: 'Editar',
        fn: () =>
          navigate(`/template/set/edit/${setData}`, { state: { from: origin } })
      },
      {
        Icon: <IconTrash size={14} />,
        label: 'Excluir',
        fn: () => setModalConfirmDelete(true)
      }
    ]

    return [...common, ...managerBoxes]
  }, [navigate, origin, setData])
  return (
    <>
      <RowOptions items={items} />

      <ModalSetView
        data={data}
        open={modalView}
        onClose={() => setModalView(false)}
      />
      <Modal
        open={modalConfirmDelete}
        onClose={() => setModalConfirmDelete(false)}
        onConfirm={handleDelete}
        loading={isLoading}
        title="Excluir Set"
        text={`Confirma a exclusão do Set ${data.code}?`}
      />
    </>
  )
}

export { SetContextMenu }
