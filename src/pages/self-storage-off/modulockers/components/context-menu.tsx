import { useState } from 'react'
import { IconKey, IconSettings } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import { ModalGeneratePin } from './modal-generate-pin'
import { ModalDraftSettings } from './modal-draft-settings'
import type { IGvOffModulockerResponse } from '../../types'

interface ModulockersContextMenuProps {
  data: IGvOffModulockerResponse
}

const ModulockersContextMenu = ({ data }: ModulockersContextMenuProps) => {
  const [modalGeneratePin, setModalGeneratePin] = useState(false)
  const [modalDraftSettings, setModalDraftSettings] = useState(false)

  const items = [
    {
      Icon: <IconKey size={14} />,
      label: 'Gerar PIN',
      fn: () => setModalGeneratePin(true)
    },
    {
      Icon: <IconSettings size={14} />,
      label: 'Draft Settings',
      fn: () => setModalDraftSettings(true)
    }
  ]

  return (
    <>
      <RowOptions items={items} />

      <ModalGeneratePin
        open={modalGeneratePin}
        onClose={() => setModalGeneratePin(false)}
      />

      <ModalDraftSettings
        open={modalDraftSettings}
        onClose={() => setModalDraftSettings(false)}
        data={data.draftSettings}
      />
    </>
  )
}

export { ModulockersContextMenu }
