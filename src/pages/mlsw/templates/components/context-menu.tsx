import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconBinoculars
  // IconEdit,
  // IconTrash
} from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import { converter } from '@/helpers/crypto'
import type { IMlswTemplate } from '../../types'
import { useServicesRemoveMlswTemplate } from '../services'
import { ModalTemplateView } from './modal-template-view'

interface TemplateContextMenuProps {
  data: IMlswTemplate
  refetch?: () => void
}

const TemplateContextMenu = ({ data, refetch }: TemplateContextMenuProps) => {
  const [modalView, setModalView] = useState(false)
  const [modalConfirmDelete, setModalConfirmDelete] = useState(false)

  const { removeTemplate, loadingRemove } = useServicesRemoveMlswTemplate()

  const navigate = useNavigate()

  const templateData = converter(JSON.stringify(data))

  const handleDelete = () => {
    toast
      .promise(removeTemplate(data.id), {
        loading: 'Excluindo template...',
        success: 'Template excluído com sucesso!'
      })
      .then(() => {
        refetch?.()
        setModalConfirmDelete(false)
      })
  }

  const items = useMemo(
    () => [
      {
        Icon: <IconBinoculars size={14} />,
        label: 'Visualizar',
        fn: () => setModalView(true)
      }
      // {
      //   Icon: <IconEdit size={14} />,
      //   label: 'Editar',
      //   fn: () => navigate(`/template/set/edit/${templateData}`)
      // },
      // {
      //   Icon: <IconTrash size={14} />,
      //   label: 'Excluir',
      //   fn: () => setModalConfirmDelete(true)
      // }
    ],
    [navigate, templateData]
  )

  return (
    <>
      <RowOptions items={items} />

      <ModalTemplateView
        data={data}
        open={modalView}
        onClose={() => setModalView(false)}
      />
      <Modal
        open={modalConfirmDelete}
        onClose={() => setModalConfirmDelete(false)}
        onConfirm={handleDelete}
        loading={loadingRemove}
        title="Excluir template"
        text={`Confirma a exclusão do template ${data.code}?`}
      />
    </>
  )
}

export { TemplateContextMenu }
