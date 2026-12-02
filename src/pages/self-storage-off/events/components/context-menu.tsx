import { useState } from 'react'
import { IconListDetails } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import { ModalEventSteps } from './modal-event-steps'
import type { IGvOffEventsResponse } from '../../types'

interface EventsContextMenuProps {
  data: IGvOffEventsResponse
}

const EventsContextMenu = ({ data }: EventsContextMenuProps) => {
  const [modalSteps, setModalSteps] = useState(false)

  const items = [
    {
      Icon: <IconListDetails size={14} />,
      label: 'Steps',
      fn: () => setModalSteps(true)
    }
  ]

  return (
    <>
      <RowOptions items={items} />

      <ModalEventSteps
        open={modalSteps}
        onClose={() => setModalSteps(false)}
        data={data}
      />
    </>
  )
}

export { EventsContextMenu }
