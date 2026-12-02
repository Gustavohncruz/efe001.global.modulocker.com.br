import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  IconArrowsMaximize,
  IconCode,
  IconLayoutGrid,
  IconMapPin
} from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import type { IMlsw } from '../../types'
import { ModalDetail } from './modal-detail'
import { ModalHistory } from './modal-history'
import { ModalTemplate } from './modal-template'
import { ModalVenue } from './modal-venue'

type ModalName = 'detail' | 'template' | 'venue' | 'history'

interface MlswContextMenuProps {
  data: IMlsw
  refetch?: () => void
}

/**
 * As ações da linha e os modais que elas abrem.
 *
 * Os modais são daqui, e não da página: cada um consulta o equipamento da
 * própria linha, e o `open` é o que libera a consulta — enquanto o menu não é
 * usado, nenhuma requisição sai.
 */
const MlswContextMenu = ({ data, refetch }: MlswContextMenuProps) => {
  const [openModal, setOpenModal] = useState<ModalName | null>(null)

  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()

  const openSettings = () =>
    navigate(`${data.id}/settings`, { state: { from: origin } })

  const handleClose = () => setOpenModal(null)

  const handleCloseAndRefetch = () => {
    setOpenModal(null)
    refetch?.()
  }

  const items = [
    {
      Icon: <IconArrowsMaximize size={14} />,
      label: 'Detalhes',
      fn: () => setOpenModal('detail')
    },
    {
      Icon: <IconLayoutGrid size={14} />,
      label: 'Armário',
      fn: () => setOpenModal('template')
    },
    {
      Icon: <IconMapPin size={14} />,
      label: 'Local de instalação',
      fn: () => setOpenModal('venue')
    },
    {
      Icon: <IconCode size={14} />,
      label: 'Settings',
      fn: openSettings
    }
  ]

  return (
    <>
      <RowOptions items={items} />

      <ModalDetail
        open={openModal === 'detail'}
        mlsw={data}
        onClose={handleClose}
        onHistoryClick={() => setOpenModal('history')}
        onSettingsClick={openSettings}
      />

      <ModalTemplate
        open={openModal === 'template'}
        mlsw={data}
        onClose={handleClose}
      />

      <ModalVenue
        open={openModal === 'venue'}
        mlsw={data}
        onClose={handleClose}
        onConfirm={handleCloseAndRefetch}
      />

      <ModalHistory
        open={openModal === 'history'}
        mlsw={data}
        onClose={handleClose}
      />
    </>
  )
}

export { MlswContextMenu }
