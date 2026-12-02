import { useNavigate } from 'react-router-dom'
import { IconZoom } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { IWppMessage } from '../../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface MessagesContextMenuProps {
  data: IWppMessage
}

const MessagesContextMenu = ({ data }: MessagesContextMenuProps) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const items = [
    {
      Icon: <IconZoom size={14} />,
      label: 'Detalhes',
      fn: () =>
        navigate(`/whatsapp/messages/${data.messageId}`, {
          state: { from: origin }
        })
    }
  ]

  return <RowOptions items={items} />
}

export { MessagesContextMenu }
