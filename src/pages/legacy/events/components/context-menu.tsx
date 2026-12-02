import { useState } from 'react'
import { IconZoom } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import { ModalEventDetail } from './modal-event-detail'
import type { ILegacyEventsResponse } from '../../types'

interface EventsContextMenuProps {
  data: ILegacyEventsResponse
}

const EventsContextMenu = ({ data }: EventsContextMenuProps) => {
  const [modalDetails, setModalDetails] = useState(false)

  const items = [
    {
      Icon: <IconZoom size={14} />,
      label: 'Detalhes',
      fn: () => setModalDetails(true),
    },
  ]
  return (
    <>
      <RowOptions items={items} />

      <ModalEventDetail
        open={modalDetails}
        onClose={() => setModalDetails(false)}
        data={data}
      />
    </>
  )
}

export { EventsContextMenu }
